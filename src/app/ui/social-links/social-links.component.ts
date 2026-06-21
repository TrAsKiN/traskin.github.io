import { ChangeDetectionStrategy, Component, input } from '@angular/core';

interface SocialLink {
  icon: string;
  url: string;
  label: string;
}

const DEFAULTS: SocialLink[] = [
  { icon: 'github', url: 'https://github.com/TrAsKiN', label: 'GitHub' },
  { icon: 'twitch', url: 'https://www.twitch.tv/traskin', label: 'Twitch' },
  {
    icon: 'linkedin',
    url: 'https://www.linkedin.com/in/marchal-simon/',
    label: 'LinkedIn',
  },
  {
    icon: 'twitter-x',
    url: 'https://twitter.com/notTrAsKiN',
    label: 'X / Twitter',
  },
];

/** Row of square social icon buttons (IconButton style). */
@Component({
  selector: 'tg-social-links',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './social-links.component.html',
  styleUrl: './social-links.component.scss',
})
export class SocialLinksComponent {
  public links = input<SocialLink[]>(DEFAULTS);
  public size = input<'sm' | 'md'>('md');
}
