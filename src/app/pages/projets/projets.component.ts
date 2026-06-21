import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { GithubService } from '../../github.service';
import { RepoView } from '../../repository';
import { ACTIVE_PROJECTS, ARCHIVED_PROJECTS, PROJECT_REPO_IDS } from '../../portfolio.data';
import { PanelComponent } from '../../ui/panel/panel.component';
import { LiveTagComponent } from '../../ui/live-tag/live-tag.component';
import { SectionMarkerComponent } from '../../ui/section-marker/section-marker.component';
import { ProjectComponent } from '../../home/project/project.component';
import { RepositoryComponent } from '../../home/repository/repository.component';
import { DossierComponent } from './dossier/dossier.component';

type Category = 'Tout' | 'FiveM' | 'Twitch' | 'Web';

const CATEGORIES: Category[] = ['Tout', 'FiveM', 'Twitch', 'Web'];

const FIVEM_RE = /fivem|redm|fxserver|gta|vehicle|hud|progress|rage|context|lsparadise|npwd|prompt/;
const TWITCH_RE = /twitch|stream|alert|obs/;

/** Classify a repo into a coarse category from its name/description/owner. */
function categoryOf(repo: RepoView): Category {
  const haystack =
    `${repo.name} ${repo.description ?? ''} ${repo.owner}`.toLowerCase();
  if (FIVEM_RE.test(haystack)) return 'FiveM';
  if (TWITCH_RE.test(haystack)) return 'Twitch';
  return 'Web';
}

/**
 * Projets — dedicated page. Active projects as dossiers, archives as manifest
 * rows, and the live open-source repos with a category filter.
 */
@Component({
  selector: 'tg-projets',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PanelComponent,
    LiveTagComponent,
    SectionMarkerComponent,
    ProjectComponent,
    RepositoryComponent,
    DossierComponent,
  ],
  templateUrl: './projets.component.html',
  styleUrl: './projets.component.scss',
})
export class ProjetsComponent {
  protected github = inject(GithubService);
  protected activeProjects = ACTIVE_PROJECTS;
  protected archivedProjects = ARCHIVED_PROJECTS;
  protected categories = CATEGORIES;
  protected filter = signal<Category>('Tout');

  /** Open-source repos (excluding the showcased projects), category-filtered. */
  protected openSource = computed(() => {
    const repos = (this.github.reposList() ?? []).filter(
      (repo) => !PROJECT_REPO_IDS.includes(repo.name),
    );
    const category = this.filter();
    return category === 'Tout'
      ? repos
      : repos.filter((repo) => categoryOf(repo) === category);
  });

  protected setFilter(category: Category): void {
    this.filter.set(category);
  }
}
