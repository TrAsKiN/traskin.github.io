import { Injectable, resource } from '@angular/core';
import { Octokit } from '@octokit/rest';
import { MinimalRepository } from './repository';

@Injectable({
  providedIn: 'root',
})
export class GithubService {
  private octokit = new Octokit();

  private reposResource = resource({
    loader: async () => {
      const response = await this.octokit.repos.listForUser({
        username: 'TrAsKiN',
      });
      return (response.data as MinimalRepository[])
        .filter((repo) => !repo.fork)
        .filter((repo) => !repo.is_template)
        .filter((repo) => repo.description)
        .sort((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0));
    },
  });

  public reposList = this.reposResource.value;
}
