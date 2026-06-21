import { ChangeDetectionStrategy, Component, input } from '@angular/core';

interface NavItem {
  label: string;
  href: string;
}

/**
 * Sticky console bar: square monogram, wordmark, tagline, mono nav and a
 * right-aligned pulsing status light. Persistent across the page.
 */
@Component({
  selector: 'tg-top-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './top-bar.component.html',
  styleUrl: './top-bar.component.scss',
})
export class TopBarComponent {
  public mark = input<string>('TK');
  public brand = input<string>('TrAsKiN');
  public tagline = input<string>('Développeur web fullstack');
  public nav = input<NavItem[]>([]);
  public status = input<string>('NOMINAL');
}
