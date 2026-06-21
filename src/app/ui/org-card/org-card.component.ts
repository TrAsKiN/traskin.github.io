import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { StatusPillComponent } from '../status-pill/status-pill.component';

type Status = 'active' | 'archived' | 'standby';

/**
 * A GitHub organization module: mono code label (+ optional badge), status
 * light, signage name, description and a meta row. Whole card links to the org.
 */
@Component({
  selector: 'tg-org-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusPillComponent],
  templateUrl: './org-card.component.html',
  styleUrl: './org-card.component.scss',
})
export class OrgCardComponent {
  public code = input.required<string>();
  public name = input.required<string>();
  public description = input.required<string>();
  public badge = input<string>('');
  public meta = input<string[]>([]);
  public status = input<Status>('active');
  public url = input<string>('#');
  /** Drop the right border so two cards can share a divider in a grid. */
  public flush = input<boolean>(false);
}
