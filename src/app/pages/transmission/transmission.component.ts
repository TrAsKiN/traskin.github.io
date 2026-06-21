import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  signal,
} from '@angular/core';
import { Profile } from '../../profile';
import { SOCIALS, STACK } from '../../portfolio.data';
import { PanelComponent } from '../../ui/panel/panel.component';
import { TagComponent } from '../../ui/tag/tag.component';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Transmission — contact page. A "Station" identity panel and a list of open
 * "Canaux" (channels). No form: just the real coordinates. The SARANG clock
 * ticks live in UTC.
 */
@Component({
  selector: 'tg-transmission',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelComponent, TagComponent],
  templateUrl: './transmission.component.html',
  styleUrl: './transmission.component.scss',
})
export class TransmissionComponent implements OnDestroy {
  protected profile = Profile;
  protected stack = STACK;
  protected channels = SOCIALS;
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
      `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())} UTC`,
    );
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
