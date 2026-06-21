import { Injectable, computed, resource } from '@angular/core';
import { Octokit } from '@octokit/rest';
import { MinimalRepository } from './repository';

const USER = 'TrAsKiN';
const ORGS = ['lunar-industries', 'lsparadise'];

export interface LanguageShare {
  name: string;
  pct: number;
}

@Injectable({
  providedIn: 'root',
})
export class GithubService {
  private octokit = new Octokit();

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
      // Dedupe by full name, drop forks/templates.
      const seen = new Set<string>();
      return all
        .filter((repo) => !repo.fork && !repo.is_template)
        .filter((repo) => {
          if (seen.has(repo.full_name)) return false;
          seen.add(repo.full_name);
          return true;
        })
        .sort((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0));
    },
  });

  /** Every non-fork repo across the operator and his organisations. */
  public allRepos = this.reposResource.value;

  /** Displayable repos: have a description and a non-dotfile name. */
  public reposList = computed(() =>
    this.allRepos()?.filter(
      (repo) => repo.description?.trim() && !repo.name.startsWith('.'),
    ),
  );

  /** Load state surfaced as a "github · live / cached / sync…" tag. */
  public state = computed<'loading' | 'live' | 'cached'>(() => {
    if (this.reposResource.isLoading()) return 'loading';
    return this.reposResource.error() ? 'cached' : 'live';
  });

  public reposCount = computed(() => this.allRepos()?.length ?? 0);

  public starsCount = computed(
    () =>
      this.allRepos()?.reduce(
        (sum, repo) => sum + (repo.stargazers_count ?? 0),
        0,
      ) ?? 0,
  );

  public topRepo = computed(() => this.allRepos()?.[0]);

  /** Top-6 language distribution by repo count, as percentages. */
  public languages = computed<LanguageShare[]>(() => {
    const repos = this.allRepos();
    if (!repos?.length) return [];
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
