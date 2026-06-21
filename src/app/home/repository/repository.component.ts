import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MinimalRepository } from '../../repository';
import { langColor } from '../../ui/lang-palette';

/**
 * RepoCard — open-source repository card driven by the GitHub repo shape: name,
 * language dot, description, stars (amber) and forks (cyan). Whole card links to
 * the repo; border tints amber on hover (no glow, no lift). The compact
 * `archived` variant drops the description.
 */
@Component({
  selector: 'tg-repository',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './repository.component.html',
  styleUrl: './repository.component.scss',
  host: {
    '[style.--lang]': 'langDot()',
  },
})
export class RepositoryComponent {
  public repository = input.required<MinimalRepository>();
  public archived = input<boolean>(false);
  protected langDot = computed(() => langColor(this.repository().language));
}
