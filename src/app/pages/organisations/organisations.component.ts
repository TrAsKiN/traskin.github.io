import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GithubService } from '../../github.service';
import { RepoView } from '../../repository';
import { Org, ORGS, orgBadge } from '../../portfolio.data';
import { PanelComponent } from '../../ui/panel/panel.component';
import { LiveTagComponent } from '../../ui/live-tag/live-tag.component';
import { SectionMarkerComponent } from '../../ui/section-marker/section-marker.component';
import { StatReadoutComponent } from '../../ui/stat-readout/stat-readout.component';
import { ButtonComponent } from '../../ui/button/button.component';
import { RepositoryComponent } from '../../home/repository/repository.component';

interface OrgBlock {
  org: Org;
  /** Real org logo: the public GitHub avatar. */
  avatar: string;
  repos: RepoView[];
  repoCount: number;
  stars: number;
  languages: number;
  dot: 'accent' | 'success';
}

/**
 * Organisations — dedicated page. One "quarter" per org: an identity panel
 * (header + live stats) followed by its grid of public repositories.
 */
@Component({
  selector: 'tg-organisations',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PanelComponent,
    LiveTagComponent,
    SectionMarkerComponent,
    StatReadoutComponent,
    ButtonComponent,
    RepositoryComponent,
  ],
  templateUrl: './organisations.component.html',
  styleUrl: './organisations.component.scss',
})
export class OrganisationsComponent {
  protected github = inject(GithubService);

  protected blocks = computed<OrgBlock[]>(() =>
    ORGS.map((org, index) => {
      const repos = this.github.reposByOwner(org.login);
      const languages = new Set(
        repos.map((repo) => repo.language).filter(Boolean),
      );
      return {
        org,
        avatar: orgBadge(org),
        repos,
        repoCount: repos.length,
        stars: repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0),
        languages: languages.size,
        dot: index === 0 ? 'accent' : 'success',
      };
    }),
  );
}
