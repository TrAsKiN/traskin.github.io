import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  signal,
} from '@angular/core';
import { BUILD_HASH } from '../../build-info';
import { Profile } from '../../profile';
import { SocialLinksComponent } from '../social-links/social-links.component';

const z = (n: number) => String(n).padStart(2, '0');

/**
 * Mono status readout + copyright/social row. The SARANG clock ticks live in
 * UTC; the build hash is the real short git SHA (see scripts/gen-build-info.mjs).
 */
@Component({
  selector: 'tg-footer-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SocialLinksComponent],
  templateUrl: './footer-strip.component.html',
  styleUrl: './footer-strip.component.scss',
})
export class FooterStripComponent implements OnDestroy {
  protected readonly build = BUILD_HASH;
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
