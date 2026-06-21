import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Project } from '../../../project';
import { PanelComponent } from '../../../ui/panel/panel.component';
import { TagComponent } from '../../../ui/tag/tag.component';
import { StatusPillComponent } from '../../../ui/status-pill/status-pill.component';
import { ButtonComponent } from '../../../ui/button/button.component';

/**
 * A project dossier: a panel with an optional 16:9 capture, signage name +
 * status, the project description, tech tags and a "Visiter" action.
 */
@Component({
  selector: 'tg-dossier',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelComponent, TagComponent, StatusPillComponent, ButtonComponent],
  templateUrl: './dossier.component.html',
  styleUrl: './dossier.component.scss',
})
export class DossierComponent {
  public project = input.required<Project>();
  public index = input.required<number>();

  protected heading = computed(
    () => `Dossier · ${String(this.index()).padStart(2, '0')}`,
  );
  protected dot = computed(() =>
    this.project().status === 'archived' ? 'faint' : 'accent',
  );
  protected hasLink = computed(() => {
    const url = this.project().url;
    return !!url && url !== '#';
  });
}
