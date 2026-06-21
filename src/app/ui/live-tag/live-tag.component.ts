import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type State = 'loading' | 'live' | 'cached';

const TEXT: Record<State, string> = {
  loading: 'sync…',
  live: 'live',
  cached: 'cached',
};

/** "github · live / cached / sync…" tag for panel headers. */
@Component({
  selector: 'tg-live-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './live-tag.component.html',
  styleUrl: './live-tag.component.scss',
})
export class LiveTagComponent {
  public state = input<State>('loading');
  protected text = computed(() => TEXT[this.state()] ?? TEXT.loading);
}
