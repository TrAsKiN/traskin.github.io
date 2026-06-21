import { ChangeDetectionStrategy, Component, input } from '@angular/core';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

/**
 * Signage-style action: mono UPPERCASE label, square corners, hairline edges.
 * Hover changes fill/colour only — the brand does not move on hover. Renders as
 * an external link (`href`); the optional `icon` is a Bootstrap Icons name.
 */
@Component({
  selector: 'tg-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  public href = input.required<string>();
  public variant = input<Variant>('primary');
  public size = input<Size>('md');
  public icon = input<string>('');
  public iconPosition = input<'leading' | 'trailing'>('trailing');
}
