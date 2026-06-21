import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { Profile } from './profile';
import { TopBarComponent } from './ui/top-bar/top-bar.component';
import { FooterStripComponent } from './ui/footer-strip/footer-strip.component';

@Component({
  selector: 'tg-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, TopBarComponent, FooterStripComponent],
})
export class AppComponent {
  private title = inject(Title);
  protected profile = Profile;

  protected nav = [
    { label: 'Console', link: '/' },
    { label: 'Projets', link: '/projets' },
    { label: 'Organisations', link: '/organisations' },
    { label: 'Transmission', link: '/transmission' },
  ];

  constructor() {
    this.title.setTitle(
      `${this.profile.lastName} "${this.profile.nickname}" ${this.profile.firstName} · ${this.profile.role}`,
    );
  }
}
