import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Status = 'nominal' | 'active' | 'live' | 'standby' | 'archived' | 'critical';

const TEXT: Record<Status, string> = {
  nominal: '● NOMINAL',
  active: '● ACTIVE',
  live: '● LIVE',
  standby: '● STANDBY',
  archived: '○ ARCHIVED',
  critical: '● CRITICAL',
};

const PULSING: Status[] = ['nominal', 'active', 'live'];

/** Small mono status indicator; live/nominal/active slowly pulse. */
@Component({
  selector: 'tg-status-pill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-pill.component.html',
  styleUrl: './status-pill.component.scss',
})
export class StatusPillComponent {
  public status = input<Status>('nominal');
  public label = input<string>('');
  protected text = computed(() => TEXT[this.status()] ?? TEXT.nominal);
  protected classes = computed(() => {
    const pulse = PULSING.includes(this.status()) ? ' pill--pulse' : '';
    return `pill pill--${this.status()}${pulse}`;
  });
}
