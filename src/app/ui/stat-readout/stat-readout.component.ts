import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'accent' | 'info' | 'success';

/** A single telemetry readout: big number, mono caption, optional gauge bar. */
@Component({
  selector: 'tg-stat-readout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stat-readout.component.html',
  styleUrl: './stat-readout.component.scss',
  host: {
    '[class]': "'tone--' + tone()",
    '[style.--gauge]': "clamped() + '%'",
  },
})
export class StatReadoutComponent {
  public value = input.required<string | number>();
  public unit = input<string>('');
  public label = input.required<string>();
  public gauge = input<number | null>(null);
  public tone = input<Tone>('accent');
  protected clamped = computed(() =>
    Math.max(0, Math.min(100, this.gauge() ?? 0)),
  );
}
