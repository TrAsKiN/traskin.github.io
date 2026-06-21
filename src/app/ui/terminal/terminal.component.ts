import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { Profile } from '../../profile';
import { ORGS } from '../../portfolio.data';

/** Default org list for the terminal, derived from the shared org data. */
const DEFAULT_ORGS: OrgRef[] = ORGS.map((org) => ({
  login: org.login,
  description: org.meta[0],
}));

/** Where the data came from — drives the header dot/label. */
type LoadState = 'connecting' | 'live' | 'cached';

/** A GitHub organisation the operator belongs to. */
interface OrgRef {
  login: string;
  description: string;
}

/** A repository row in the "top by stars" listing. */
interface RepoStat {
  name: string;
  stars: number;
  language: string;
}

/** A single recent commit from the public activity feed. */
interface CommitLog {
  sha: string;
  repo: string;
  message: string;
}

/** Everything the terminal needs to render one full transcript. */
interface ProfileSnapshot {
  displayName: string;
  login: string;
  publicRepos: string | number;
  followers: string | number;
  following: string | number;
  orgs: OrgRef[];
  topRepos: RepoStat[];
  recentCommits: CommitLog[];
  /** false when figures are the offline fallback rather than the live API. */
  isLive: boolean;
}

/** Semantic colour of a printed chunk; mapped to a CSS class in the SCSS. */
type Tone = 'prompt' | 'accent' | 'info' | 'muted' | 'faint';

/** A coloured run of text inside an output line. */
interface Segment {
  text: string;
  tone: Tone;
}

/** One line of the transcript: a typed command, or printed output. */
type TranscriptLine =
  | { kind: 'command'; command: string }
  | { kind: 'output'; segments: Segment[] };

/** Tone → SCSS class (defined under `.term__screen` in the stylesheet). */
const TONE_CLASS: Record<Tone, string> = {
  prompt: 'term-fg-live',
  accent: 'term-fg-accent',
  info: 'term-fg-info',
  muted: 'term-fg-muted',
  faint: 'term-fg-faint',
};

/** How many entries each listing shows. */
const MAX_TOP_REPOS = 5;
const MAX_COMMITS = 5;

/** Short-SHA length and commit-subject truncation. */
const SHA_LENGTH = 7;
const COMMIT_SUBJECT_MAX = 46;

/** Column widths used to align the monospace output. */
const ORG_NAME_WIDTH = 20;
const REPO_NAME_WIDTH = 22;

/** Animation timings (ms). */
const TYPE_CHAR_MIN_MS = 30;
const TYPE_CHAR_JITTER_MS = 44;
const PAUSE_BEFORE_COMMAND_MS = 720;
const PAUSE_AFTER_COMMAND_MS = 200;
const PAUSE_AFTER_OUTPUT_MS = 95;
const PAUSE_BEFORE_REPLAY_MS = 4600;

/** Figures shown when the public API is unreachable or rate-limited. */
const FALLBACK_SNAPSHOT: Omit<ProfileSnapshot, 'orgs'> = {
  displayName: Profile.fullName,
  login: Profile.nickname,
  publicRepos: '30+',
  followers: '—',
  following: '—',
  topRepos: [
    { name: 'hud', stars: 14, language: 'TypeScript' },
    { name: 'vehicles', stars: 11, language: 'Lua' },
    { name: 'fxserver', stars: 9, language: 'Shell' },
    { name: 'symfony-react-ts', stars: 8, language: 'PHP' },
    { name: 'twitch-tools-js', stars: 7, language: 'TypeScript' },
  ],
  recentCommits: [],
  isLive: false,
};

// ---- Minimal shapes of the GitHub REST responses we consume ----------------
interface GhUser {
  name: string | null;
  login: string;
  public_repos: number;
  followers: number;
  following: number;
}
interface GhSearchItem {
  full_name: string;
  stargazers_count: number;
  language: string | null;
}
interface GhSearchResult {
  items: GhSearchItem[];
}
interface GhCommit {
  sha: string;
  message: string;
}
interface GhEvent {
  type: string;
  repo: { name: string };
  payload?: { commits?: GhCommit[] };
}

/**
 * Live terminal: types real shell commands and prints LIVE data from the public
 * GitHub API (whoami, org list, top repos by stars, recent commits, profile
 * summary). Falls back to cached figures when the API is unreachable or
 * rate-limited (60 req/h without a token). The header dot/label reflect state.
 *
 * Rendering note: transcript lines are appended as plain DOM nodes (not via the
 * Angular template) so the typing animation can mutate text imperatively.
 * Colours are applied with CSS classes — see `TONE_CLASS` and the stylesheet.
 */
@Component({
  selector: 'tg-terminal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './terminal.component.html',
  styleUrl: './terminal.component.scss',
  host: {
    '[style.--screen-h]': "height() + 'px'",
  },
})
export class TerminalComponent implements OnDestroy {
  public user = input<string>(Profile.nickname);
  public orgs = input<OrgRef[]>(DEFAULT_ORGS);
  public height = input<number>(360);

  protected screen = viewChild.required<ElementRef<HTMLDivElement>>('screen');
  protected state = signal<LoadState>('connecting');
  protected label = computed(() => {
    switch (this.state()) {
      case 'live':
        return 'git · live';
      case 'cached':
        return 'git · cached';
      default:
        return 'git · connecting…';
    }
  });

  /** Cleared on destroy to stop the animation loop and pending fetches. */
  private running = true;

  constructor() {
    afterNextRender(() => this.start());
  }

  ngOnDestroy(): void {
    this.running = false;
  }

  /** The `login@dev` shell prompt. */
  private get prompt(): string {
    return `${this.user().toLowerCase()}@dev`;
  }

  // ---- Orchestration -------------------------------------------------------

  /** Load data once, then loop the transcript until the component is gone. */
  private async start(): Promise<void> {
    const snapshot = await this.loadSnapshot();
    if (!this.running) return;
    this.state.set(snapshot.isLive ? 'live' : 'cached');

    const transcript = this.buildTranscript(snapshot);
    while (this.running) {
      await this.playOnce(transcript);
      await this.sleep(PAUSE_BEFORE_REPLAY_MS);
    }
  }

  /** Render the whole transcript once, typing commands and printing output. */
  private async playOnce(transcript: TranscriptLine[]): Promise<void> {
    this.clearScreen();
    let isFirstCommand = true;

    for (const line of transcript) {
      if (!this.running) return;

      if (line.kind === 'command') {
        if (!isFirstCommand) await this.sleep(PAUSE_BEFORE_COMMAND_MS);
        isFirstCommand = false;
        await this.typeCommand(line.command);
        await this.sleep(PAUSE_AFTER_COMMAND_MS);
      } else {
        this.printOutput(line.segments);
        await this.sleep(PAUSE_AFTER_OUTPUT_MS);
      }
    }

    // Leave a blinking idle prompt before the replay pause.
    this.printIdlePrompt();
  }

  // ---- Data loading --------------------------------------------------------

  /** Build a snapshot from the live API, falling back to cached figures. */
  private async loadSnapshot(): Promise<ProfileSnapshot> {
    const orgs = this.orgs();
    const fallback: ProfileSnapshot = { ...FALLBACK_SNAPSHOT, orgs };

    try {
      const user = this.user();
      const [profile, events, userRepos, ...orgRepos] = await Promise.all([
        this.fetchJson<GhUser>(`https://api.github.com/users/${user}`),
        this.fetchJson<GhEvent[]>(
          `https://api.github.com/users/${user}/events/public?per_page=60`,
        ),
        this.fetchJson<GhSearchResult>(
          this.searchUrl(`user:${user}+fork:false`),
        ),
        ...orgs.map((org) =>
          this.fetchJson<GhSearchResult>(
            this.searchUrl(`org:${org.login}`),
          ).catch(() => null),
        ),
      ]);

      const topRepos = this.pickTopRepos(userRepos, orgRepos);
      return {
        displayName: profile.name || profile.login,
        login: profile.login,
        publicRepos: profile.public_repos,
        followers: profile.followers,
        following: profile.following,
        orgs,
        topRepos: topRepos.length ? topRepos : fallback.topRepos,
        recentCommits: this.pickRecentCommits(events),
        isLive: true,
      };
    } catch {
      return fallback;
    }
  }

  /** GitHub repo search sorted by stars, capped to the listing size. */
  private searchUrl(query: string): string {
    return `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=10`;
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) throw new Error(`GitHub ${response.status}`);
    return response.json();
  }

  /** Merge user + org search results, dedupe, keep the top N by stars. */
  private pickTopRepos(
    userRepos: GhSearchResult,
    orgRepos: (GhSearchResult | null)[],
  ): RepoStat[] {
    const items = [
      ...(userRepos?.items ?? []),
      ...orgRepos.flatMap((result) => result?.items ?? []),
    ].sort((a, b) => b.stargazers_count - a.stargazers_count);

    const seen = new Set<string>();
    const top: RepoStat[] = [];
    for (const item of items) {
      if (seen.has(item.full_name)) continue;
      seen.add(item.full_name);
      top.push({
        name: item.full_name.split('/').pop() ?? item.full_name,
        stars: item.stargazers_count,
        language: item.language || '—',
      });
      if (top.length >= MAX_TOP_REPOS) break;
    }
    return top;
  }

  /** Take the latest commit of each recent push event, up to MAX_COMMITS. */
  private pickRecentCommits(events: GhEvent[]): CommitLog[] {
    if (!Array.isArray(events)) return [];

    const commits: CommitLog[] = [];
    for (const event of events) {
      if (event.type !== 'PushEvent' || !event.payload?.commits?.length) {
        continue;
      }
      const latest = event.payload.commits.at(-1)!;
      commits.push({
        sha: latest.sha.slice(0, SHA_LENGTH),
        repo: event.repo.name.split('/').pop() ?? event.repo.name,
        message: latest.message.split('\n')[0].slice(0, COMMIT_SUBJECT_MAX),
      });
      if (commits.length >= MAX_COMMITS) break;
    }
    return commits;
  }

  // ---- Transcript model ----------------------------------------------------

  /** Turn a snapshot into the ordered list of commands + output lines. */
  private buildTranscript(snapshot: ProfileSnapshot): TranscriptLine[] {
    const lines: TranscriptLine[] = [];
    const command = (command: string) => lines.push({ kind: 'command', command });
    const output = (segments: Segment[]) =>
      lines.push({ kind: 'output', segments });

    command('whoami');
    output([
      seg(snapshot.login.toLowerCase(), 'prompt'),
      seg(' — ', 'faint'),
      seg(`${snapshot.displayName} · « ${Profile.nickname} »`, 'muted'),
    ]);

    command('gh org list');
    for (const org of snapshot.orgs) {
      output([
        seg(padRight(org.login, ORG_NAME_WIDTH), 'muted'),
        seg(org.description, 'faint'),
      ]);
    }

    command(`gh repo list --sort stars -L ${MAX_TOP_REPOS}`);
    for (const repo of snapshot.topRepos) {
      output([
        seg(padRight(repo.name, REPO_NAME_WIDTH), 'muted'),
        seg(`★ ${String(repo.stars).padStart(3)}`, 'accent'),
        seg(`  ${repo.language}`, 'info'),
      ]);
    }

    if (snapshot.recentCommits.length) {
      command(`git log --oneline -${MAX_COMMITS}`);
      for (const commit of snapshot.recentCommits) {
        output([
          seg(`${commit.sha} `, 'accent'),
          seg(`${commit.repo} `, 'info'),
          seg(commit.message, 'muted'),
        ]);
      }
    }

    command(`gh api users/${this.user()}`);
    output([
      seg('repos ', 'muted'),
      seg(String(snapshot.publicRepos), 'accent'),
      seg(' · ', 'faint'),
      seg('followers ', 'muted'),
      seg(String(snapshot.followers), 'accent'),
      seg(' · ', 'faint'),
      seg('following ', 'muted'),
      seg(String(snapshot.following), 'accent'),
    ]);

    return lines;
  }

  // ---- DOM rendering -------------------------------------------------------

  private clearScreen(): void {
    this.screen().nativeElement.replaceChildren();
  }

  /** Append an empty wrapping line to the screen and return it. */
  private appendLine(): HTMLDivElement {
    const line = document.createElement('div');
    line.classList.add('term__line');
    this.screen().nativeElement.appendChild(line);
    return line;
  }

  /** Print an output line as coloured spans. */
  private printOutput(segments: Segment[]): void {
    this.appendLine().innerHTML = renderSegments(segments);
  }

  /** Print a non-typed prompt with a blinking caret (idle state). */
  private printIdlePrompt(): void {
    this.appendLine().innerHTML = `${this.promptHtml()} <span class="term__caret"></span>`;
  }

  /** Type a command after the prompt, one character at a time. */
  private async typeCommand(command: string): Promise<void> {
    const line = this.appendLine();
    line.innerHTML = `${this.promptHtml()} <span class="term__typed"></span><span class="term__caret"></span>`;
    const typed = line.querySelector<HTMLElement>('.term__typed')!;
    const caret = line.querySelector('.term__caret');

    for (const char of command) {
      if (!this.running) break;
      typed.textContent += char;
      await this.sleep(TYPE_CHAR_MIN_MS + Math.random() * TYPE_CHAR_JITTER_MS);
    }
    caret?.remove();
  }

  /** The coloured `login@dev:~$` prompt as HTML. */
  private promptHtml(): string {
    return renderSegments([
      seg(this.prompt, 'prompt'),
      seg(':~$', 'faint'),
    ]);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/** Build a coloured segment. */
function seg(text: string, tone: Tone): Segment {
  return { text, tone };
}

/** Render segments to HTML spans, escaping text and applying tone classes. */
function renderSegments(segments: Segment[]): string {
  return segments
    .map((s) => `<span class="${TONE_CLASS[s.tone]}">${escapeHtml(s.text)}</span>`)
    .join('');
}

/** Right-pad to a fixed column width (monospace alignment). */
function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length);
}

/** Escape the only characters that matter inside our generated markup. */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}
