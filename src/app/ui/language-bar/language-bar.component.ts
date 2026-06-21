import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LanguageShare } from '../../github.service';
import { langColor } from '../lang-palette';
import { LangDotComponent } from '../lang-dot/lang-dot.component';

/** GitHub-linguist style stacked bar + legend. */
@Component({
  selector: 'tg-language-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LangDotComponent],
  templateUrl: './language-bar.component.html',
  styleUrl: './language-bar.component.scss',
  host: {
    '[style.--bars]': 'gradient()',
  },
})
export class LanguageBarComponent {
  public languages = input.required<LanguageShare[]>();
  protected color = langColor;

  /** Stacked bar rendered as a single hard-stop linear-gradient. */
  protected gradient = computed(() => {
    const stops: string[] = [];
    let acc = 0;
    for (const lang of this.languages()) {
      const c = langColor(lang.name);
      stops.push(`${c} ${acc}% ${acc + lang.pct}%`);
      acc += lang.pct;
    }
    return stops.length ? `linear-gradient(90deg, ${stops.join(', ')})` : 'none';
  });
}
