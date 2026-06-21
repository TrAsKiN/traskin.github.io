import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Profile } from '../../profile';

interface NavItem {
  label: string;
  link: string;
}

/**
 * Sticky console bar: square monogram, wordmark, tagline, mono nav (routed) and
 * a right-aligned pulsing status light. Persistent across pages.
 */
@Component({
  selector: 'tg-top-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './top-bar.component.html',
  styleUrl: './top-bar.component.scss',
})
export class TopBarComponent {
  public mark = input<string>('TK');
  public brand = input<string>(Profile.nickname);
  public tagline = input<string>(Profile.role);
  public nav = input<NavItem[]>([]);
  public status = input<string>('NOMINAL');
}
