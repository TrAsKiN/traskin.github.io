import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Project, ProjectStatus } from '../../project';
import { StatusPillComponent } from '../../ui/status-pill/status-pill.component';
import { TagComponent } from '../../ui/tag/tag.component';

/**
 * ProjectRow — a manifest entry: signage name + description, tech tags, a meta
 * column and a status, with a trailing ↗ that slides on hover. The whole row is
 * a link; background fills (no vertical movement) on hover.
 */
@Component({
  selector: 'tg-project',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TagComponent, StatusPillComponent],
  templateUrl: './project.component.html',
  styleUrl: './project.component.scss',
})
export class ProjectComponent {
  public project = input.required<Project>();

  protected status = computed<ProjectStatus>(
    () =>
      this.project().status ??
      (this.project().archived ? 'archived' : 'active'),
  );
  protected meta = computed(
    () => this.project().meta ?? (this.project().archived ? 'Archive' : ''),
  );
  protected href = computed(
    () => this.project().url ?? this.project().sources ?? '',
  );
}
