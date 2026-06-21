import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { GithubService } from '../github.service';
import { Profile } from '../profile';
import {
  ACTIVE_PROJECTS,
  ARCHIVED_PROJECTS,
  BIO,
  ORGS,
  PROJECT_REPO_IDS,
  STACK,
  orgBadge,
} from '../portfolio.data';
import { Project } from '../project';
import { ProjectComponent } from './project/project.component';
import { RepositoryComponent } from './repository/repository.component';
import { PanelComponent } from '../ui/panel/panel.component';
import { LiveTagComponent } from '../ui/live-tag/live-tag.component';
import { TerminalComponent } from '../ui/terminal/terminal.component';
import { StatReadoutComponent } from '../ui/stat-readout/stat-readout.component';
import { LanguageBarComponent } from '../ui/language-bar/language-bar.component';
import { OrgCardComponent } from '../ui/org-card/org-card.component';
import { TagComponent } from '../ui/tag/tag.component';
import { SocialLinksComponent } from '../ui/social-links/social-links.component';

const FALLBACK_LANGUAGES = [
  { name: 'TypeScript', pct: 34 },
  { name: 'PHP', pct: 24 },
  { name: 'Lua', pct: 18 },
  { name: 'JavaScript', pct: 14 },
  { name: 'Shell', pct: 10 },
];

@Component({
  selector: 'tg-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ProjectComponent,
    RepositoryComponent,
    PanelComponent,
    LiveTagComponent,
    TerminalComponent,
    StatReadoutComponent,
    LanguageBarComponent,
    OrgCardComponent,
    TagComponent,
    SocialLinksComponent,
  ],
})
export class HomeComponent {
  protected github = inject(GithubService);

  // Single source of truth — shared with the dedicated pages.
  protected profile = Profile;
  protected bio = BIO;
  protected stack = STACK;
  protected orgs = ORGS;
  protected orgBadge = orgBadge;
  protected activeProjects = ACTIVE_PROJECTS;

  /** Archived projects, with live star counts grafted on where available. */
  protected archivedProjects = computed<Project[]>(() => {
    const repos = this.github.reposList();
    return ARCHIVED_PROJECTS.map((project) => {
      const stars = repos.find((repo) => repo.name === project.id)
        ?.stargazers_count;
      return stars ? { ...project, stars } : project;
    });
  });

  /** Live language distribution; falls back to an illustrative split. */
  protected languages = computed(() => {
    const live = this.github.languages();
    return live.length ? live : FALLBACK_LANGUAGES;
  });

  protected reposCount = computed(() => this.github.reposCount() || 22);
  protected starsCount = computed(() => this.github.starsCount() || 70);
  protected langCount = computed(() => this.languages().length);

  /** Open-source repos that are not already showcased as projects. */
  protected repositories = computed(() =>
    this.github
      .reposList()
      .filter((repo) => !PROJECT_REPO_IDS.includes(repo.name)),
  );
  protected openRepos = computed(() =>
    this.repositories().filter((repo) => !repo.archived),
  );
  protected archivedRepos = computed(() =>
    this.repositories().filter((repo) => repo.archived),
  );
}
