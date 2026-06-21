import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Small round colour swatch for a language (legend entries, repo cards). */
@Component({
  selector: 'tg-lang-dot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  styleUrl: './lang-dot.component.scss',
  host: {
    '[style.--c]': 'color()',
  },
})
export class LangDotComponent {
  public color = input.required<string>();
}
