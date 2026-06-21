import { ChangeDetectionStrategy, Component, input } from '@angular/core';

type Dot = 'success' | 'accent' | 'info' | 'faint';

/**
 * The console's base surface: a bordered instrument panel with a mono header
 * (status dot + heading + optional right-aligned meta) over a projected body.
 * `heading` is used instead of `title` to avoid colliding with the native HTML
 * `title` attribute (which would render a browser tooltip on every panel).
 * Right-aligned meta is projected via `[meta]`; plain text via the `meta` input.
 */
@Component({
  selector: 'tg-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './panel.component.html',
  styleUrl: './panel.component.scss',
})
export class PanelComponent {
  public heading = input<string>('');
  public dot = input<Dot>('success');
  public meta = input<string>('');
  public padded = input<boolean>(true);
}
