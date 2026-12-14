import { Injectable, computed, resource } from '@angular/core';
import { Octokit } from '@octokit/rest';
import { MinimalRepository, RepoView } from './repository';

const USER = 'TrAsKiN';
const ORGS = ['lunar-industries', 'lsparadise'];

export interface LanguageShare {
  name: string;
  pct: number;
}

/** Cached repos shown when the public API is unreachable / rate-limited. */
const FALLBACK_REPOS: RepoView[] = [
  { id: 294690722, name: 'owl-buvette', description: 'A multiple player for the OWL viewing parties by Féfé', language: 'TypeScript', stargazers_count: 8, forks_count: 3, html_url: 'https://github.com/TrAsKiN/owl-buvette', owner: 'TrAsKiN', archived: false, fork: false },
  { id: 234370348, name: 'traskin-stream-alerts', description: 'My Twitch Alerts Display System for OBS Studio', language: 'JavaScript', stargazers_count: 6, forks_count: 0, html_url: 'https://github.com/TrAsKiN/traskin-stream-alerts', owner: 'TrAsKiN', archived: true, fork: false },
  { id: 420108379, name: 'vehicles', description: 'Customizable vehicle management for FiveM', language: 'Lua', stargazers_count: 4, forks_count: 2, html_url: 'https://github.com/TrAsKiN/vehicles', owner: 'TrAsKiN', archived: false, fork: false },
  { id: 433016917, name: 'fxserver', description: 'FXServer for FiveM and RedM with Docker', language: 'Dockerfile', stargazers_count: 1, forks_count: 5, html_url: 'https://github.com/TrAsKiN/fxserver', owner: 'TrAsKiN', archived: false, fork: false },
  { id: 435259442, name: 'hud', description: 'A car dashboard for FiveM', language: 'JavaScript', stargazers_count: 1, forks_count: 3, html_url: 'https://github.com/TrAsKiN/hud', owner: 'TrAsKiN', archived: false, fork: false },
  { id: 435450637, name: 'progress', description: 'A native progress bar for FiveM', language: 'Lua', stargazers_count: 1, forks_count: 1, html_url: 'https://github.com/TrAsKiN/progress', owner: 'TrAsKiN', archived: false, fork: false },
  { id: 597456838, name: 'twitch-tools-js', description: 'A Twitch tools for events and chat', language: 'TypeScript', stargazers_count: 0, forks_count: 1, html_url: 'https://github.com/TrAsKiN/twitch-tools-js', owner: 'TrAsKiN', archived: true, fork: false },
  { id: 445857324, name: 'oxmysql', description: 'MySQL resource for FX Server', language: 'TypeScript', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/lsparadise/oxmysql', owner: 'lsparadise', archived: false, fork: true },
  { id: 449709563, name: 'vPrompt', description: '3D Interactive Prompts for FiveM', language: 'Lua', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/lsparadise/vPrompt', owner: 'lsparadise', archived: false, fork: true },
  { id: 1400654756, name: 'bidule-store', description: null, language: 'TypeScript', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/lunar-industries/bidule-store', owner: 'lunar-industries', archived: false, fork: false },
  { id: 1240793590, name: 'website', description: null, language: 'HTML', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/lunar-industries/website', owner: 'lunar-industries', archived: false, fork: false },
];

/** Normalise a GitHub REST repository to the trimmed UI shape. */
function toRepoView(repo: MinimalRepository): RepoView {
  return {
    id: repo.id,
    name: repo.name,
    description: repo.description,
    language: repo.language ?? null,
    stargazers_count: repo.stargazers_count ?? 0,
    forks_count: repo.forks_count ?? 0,
    html_url: repo.html_url,
    owner: repo.owner?.login ?? USER,
    archived: repo.archived ?? false,
    fork: repo.fork,
  };
}

/** localStorage key holding an optional personal access token (dev only). */
const TOKEN_KEY = 'gh_token';

/**
 * Read a GitHub token from localStorage. Lets a developer raise the
 * unauthenticated rate limit (60 → 5000 req/h) without committing anything:
 *
 *   localStorage.setItem('gh_token', 'ghp_xxx'); // then reload
 *   localStorage.removeItem('gh_token');         // to drop it
 *
 * A read-only/public-scope (or fine-grained, no-scope) token is enough.
 */
function readToken(): string | undefined {
  try {
    return localStorage.getItem(TOKEN_KEY)?.trim() || undefined;
  } catch {
    return undefined;
  }
}

@Injectable({
  providedIn: 'root',
})
export class GithubService {
  private octokit = new Octokit({ auth: readToken() });

  private reposResource = resource({
    loader: async () => {
      const requests = [
        this.octokit.repos.listForUser({ username: USER, per_page: 100 }),
        ...ORGS.map((org) =>
          this.octokit.repos
            .listForOrg({ org, per_page: 100 })
            .catch(() => ({ data: [] as MinimalRepository[] })),
        ),
      ];
      const responses = await Promise.all(requests);
      const all = responses.flatMap(
        (response) => response.data as MinimalRepository[],
      );
      // Keep forks (orgs list them); drop private/templates; dedupe; normalise.
      const seen = new Set<string>();
      const repos = all
        // Public only — a local token must not surface private repos that a
        // real (anonymous) visitor would never see.
        .filter((repo) => !repo.private && !repo.is_template)
        .filter((repo) => {
          if (seen.has(repo.full_name)) return false;
          seen.add(repo.full_name);
          return true;
        })
        .map(toRepoView)
        .sort((a, b) => b.stargazers_count - a.stargazers_count);
      if (!repos.length) throw new Error('no repos');
      return repos;
    },
  });

  /** Load state surfaced as a "github · live / cached / sync…" tag. */
  public state = computed<'loading' | 'live' | 'cached'>(() => {
    if (this.reposResource.isLoading()) return 'loading';
    return this.reposResource.error() ? 'cached' : 'live';
  });

  /** Every public repo, forks included (live, or the cached fallback). */
  public allRepos = computed<RepoView[]>(
    () => this.reposResource.value() ?? FALLBACK_REPOS,
  );

  /** Original (non-fork) repos — the basis for stats and the open-source list. */
  private sources = computed(() => this.allRepos().filter((r) => !r.fork));

  /** Displayable own repos: non-fork, with a description and a non-dot name. */
  public reposList = computed(() =>
    this.sources().filter(
      (repo) => repo.description?.trim() && !repo.name.startsWith('.'),
    ),
  );

  /**
   * Public repos owned by a given user/org login, for an org's own page. An org
   * lists everything it publishes: forks ARE included and a description is NOT
   * required (e.g. lunar-industries/website). Only dotfiles (.github) are hidden.
   */
  public reposByOwner(login: string): RepoView[] {
    return this.allRepos().filter(
      (repo) => repo.owner === login && !repo.name.startsWith('.'),
    );
  }

  public reposCount = computed(() => this.sources().length);

  public starsCount = computed(() =>
    this.sources().reduce((sum, repo) => sum + repo.stargazers_count, 0),
  );

  public topRepo = computed(() => this.sources()[0]);

  /** Top-6 language distribution by repo count, as percentages. */
  public languages = computed<LanguageShare[]>(() => {
    const repos = this.sources();
    if (!repos.length) return [];
    const counts = new Map<string, number>();
    for (const repo of repos) {
      if (!repo.language) continue;
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
    const total = [...counts.values()].reduce((a, b) => a + b, 0) || 1;
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, n]) => ({ name, pct: Math.round((n / total) * 100) }));
  });
}
