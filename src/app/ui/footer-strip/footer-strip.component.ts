import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  signal,
} from '@angular/core';
import { Profile } from '../../profile';
import { SocialLinksComponent } from '../social-links/social-links.component';

const z = (n: number) => String(n).padStart(2, '0');

/**
 * Mono status readout + copyright/social row. The SARANG clock ticks live in
 * UTC; the build hash / sector are decorative signage.
 */
@Component({
  selector: 'tg-footer-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SocialLinksComponent],
  templateUrl: './footer-strip.component.html',
  styleUrl: './footer-strip.component.scss',
})
export class FooterStripComponent implements OnDestroy {
  protected readonly build = 'a4f9c2e';
  protected readonly copyright = `© 2026 · ${Profile.lastName} « ${Profile.nickname} » ${Profile.firstName.toUpperCase()}`;
  protected readonly githubHandle = `github.com/${Profile.nickname}`;
  protected clock = signal('--:--:-- UTC');
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    afterNextRender(() => {
      this.tick();
      this.timer = setInterval(() => this.tick(), 1000);
    });
  }

  private tick(): void {
    const now = new Date();
    this.clock.set(
      `${z(now.getUTCHours())}:${z(now.getUTCMinutes())}:${z(now.getUTCSeconds())} UTC`,
    );
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
