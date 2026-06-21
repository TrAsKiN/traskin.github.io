import { ChangeDetectionStrategy, Component, input } from '@angular/core';

type Tone = 'neutral' | 'accent' | 'info' | 'success';

/** Mono chip for technologies and metadata. Square, hairline. */
@Component({
  selector: 'tg-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tag.component.html',
  styleUrl: './tag.component.scss',
})
export class TagComponent {
  public tone = input<Tone>('neutral');
}
