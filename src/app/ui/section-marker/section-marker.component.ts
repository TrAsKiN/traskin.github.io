import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Opens a section: a bracketed mono index, a Saira-Condensed signage title, a
 * hairline rule, and an optional right-aligned readout.
 */
@Component({
  selector: 'tg-section-marker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-marker.component.html',
  styleUrl: './section-marker.component.scss',
})
export class SectionMarkerComponent {
  public index = input<number | null>(null);
  public heading = input.required<string>();
  public readout = input<string>('');
  protected badge = computed(() => {
    const index = this.index();
    return index === null ? '' : `[ ${String(index).padStart(2, '0')} ]`;
  });
}
