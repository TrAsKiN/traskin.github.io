import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Social, SOCIALS } from '../../portfolio.data';

/** Row of square social icon buttons (IconButton style). */
@Component({
  selector: 'tg-social-links',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './social-links.component.html',
  styleUrl: './social-links.component.scss',
})
export class SocialLinksComponent {
  public links = input<Social[]>(SOCIALS);
  public size = input<'sm' | 'md'>('md');
}
