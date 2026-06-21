import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { GithubService } from '../github.service';
import { Profile } from '../profile';
import { Project } from '../project';
import { ProjectComponent } from './project/project.component';
import { RepositoryComponent } from './repository/repository.component';
import { PanelComponent } from '../ui/panel/panel.component';
import { LiveTagComponent } from '../ui/live-tag/live-tag.component';
import { TerminalComponent } from '../ui/terminal/terminal.component';
import { StatReadoutComponent } from '../ui/stat-readout/stat-readout.component';
import { LanguageBarComponent } from '../ui/language-bar/language-bar.component';
import { OrgCardComponent } from '../ui/org-card/org-card.component';
import { TagComponent } from '../ui/tag/tag.component';
import { SocialLinksComponent } from '../ui/social-links/social-links.component';

interface Org {
  code: string;
  name: string;
  description: string;
  badge?: string;
  meta: string[];
  status: 'active';
  url: string;
}

const BIO =
  'Curieux et passionné, je baigne dans le monde du développement web depuis ' +
  "plus de 15 ans. Autodidacte de nature, j'ai construit mes compétences par " +
  "l'expérimentation, la pratique et la formation continue, validées par des " +
  "certifications et diplômes. Cette démarche m'a permis de maîtriser un large " +
  'éventail de technologies web, du front-end au back-end, en passant par les ' +
  "bases de données. Toujours à l'affût des dernières innovations, je suis " +
  "enthousiaste à l'idée de mettre mes compétences au service de nouveaux défis.";

@Component({
  selector: 'tg-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ProjectComponent,
    RepositoryComponent,
    PanelComponent,
    LiveTagComponent,
    TerminalComponent,
    StatReadoutComponent,
    LanguageBarComponent,
    OrgCardComponent,
    TagComponent,
    SocialLinksComponent,
  ],
})
export class HomeComponent {
  protected github = inject(GithubService);

  protected profile = Profile;
  protected bio = BIO;

  protected stack = [
    'HTML',
    'CSS',
    'JavaScript',
    'TypeScript',
    'PHP',
    'SQL',
    'Lua',
  ];

  protected orgs: Org[] = [
    {
      code: 'ORG · INFRA & WEB',
      name: 'Lunar Industries',
      badge: 'assets/lunar-industries-badge.png',
      description:
        "Mon organisation de projets personnels & d'infrastructure : applications web, outils et services. Identité « Sector 6 · Sarang Station » (réf. Moon, 2009).",
      meta: ['web · tooling', 'Angular · TS · Go'],
      status: 'active',
      url: 'https://github.com/lunar-industries',
    },
    {
      code: 'ORG · FIVEM',
      name: 'Los Santos Paradise',
      description:
        'Division gaming : ressources et serveur FiveM (GTA V modifié). Lua côté serveur, interfaces en TypeScript / React.',
      meta: ['gaming · fivem', 'Lua · TS · React'],
      status: 'active',
      url: 'https://github.com/lsparadise',
    },
  ];

  /** Live language distribution; falls back to an illustrative split. */
  protected languages = computed(() => {
    const live = this.github.languages();
    return live.length
      ? live
      : [
          { name: 'TypeScript', pct: 34 },
          { name: 'PHP', pct: 24 },
          { name: 'Lua', pct: 18 },
          { name: 'JavaScript', pct: 14 },
          { name: 'Shell', pct: 10 },
        ];
  });

  protected reposCount = computed(() => this.github.reposCount() || 22);
  protected starsCount = computed(() => this.github.starsCount() || 70);
  protected langCount = computed(() => this.languages().length);
  protected starsGauge = computed(() => Math.min(100, this.starsCount()));

  protected repositories = computed(() => {
    const projects = this.projects();
    return this.github
      .reposList()
      ?.filter((repo) => !projects.some((project) => project.id === repo.name));
  });

  protected openRepos = computed(() =>
    this.repositories()?.filter((repo) => !repo.archived),
  );
  protected archivedRepos = computed(() =>
    this.repositories()?.filter((repo) => repo.archived),
  );

  protected activeProjects = computed(() =>
    this.projects().filter((project) => !project.archived),
  );
  protected archivedProjects = computed(() =>
    this.projects().filter((project) => project.archived),
  );

  protected projects = computed<Project[]>(() => [
    {
      id: 'lsparadise',
      name: 'Los Santos Paradise',
      image: 'lsparadise.png',
      technologies: ['Symfony', 'Lua', 'Docker', 'TypeScript'],
      meta: 'FiveM',
      status: 'active',
      description:
        '<strong>Los Santos Paradise</strong> est un serveur modifié par mes soins pour le jeu GTA V utilisant FiveM. Le code est écrit en Lua et certaines interfaces en jeu utilisent du JavaScript.',
      url: 'https://lsparadise.fr/',
    },
    {
      id: 'nikke-tools',
      name: 'Nikke Tools',
      image: 'nikke-tools.png',
      technologies: ['Angular', 'Material'],
      meta: 'Web app',
      status: 'active',
      description:
        '<strong>Nikke Tools</strong> est un projet de site web pour le jeu mobile Nikke. Il permet de suivre ses personnages pour les optimiser au mieux.',
      url: 'https://nikke.traskin.net/fr/',
    },
    {
      id: 'owl-buvette',
      name: 'OWL Buvette',
      image: 'owl-buvette.png',
      technologies: ['Angular', 'Bootstrap'],
      description:
        '<strong>OWL Buvette</strong> est un outil créé à l\'origine pour le streamer <a href="https://www.twitch.tv/fefegg" target="_blank" rel="noreferrer">Féfé</a> afin de suivre sur un seul écran les flux de son live et celui de l\'Overwatch League.',
      url: 'https://traskin.github.io/owl-buvette/',
      sources: 'https://github.com/TrAsKiN/owl-buvette',
      stars: this.github
        .reposList()
        ?.find((repo) => repo.name === 'owl-buvette')?.stargazers_count,
      archived: true,
    },
    {
      id: 'tech-watch',
      name: 'Tech Watch',
      image: 'tech-watch.png',
      technologies: ['Symfony', 'React.js', 'Bootstrap', 'API', 'Docker'],
      description:
        "<strong>Tech Watch</strong> vous permet de regrouper toutes vos sources d'informations en un seul endroit. Que ce soit des utilisateurs Twitter que vous suivez assidûment ou des flux RSS que vous consultez régulièrement, vous pouvez créer et partager une liste personnalisée.",
      archived: true,
    },
    {
      id: 'slideshow',
      name: 'Slideshow',
      technologies: ['Angular', 'Bootstrap', 'Google API'],
      description:
        "<strong>Slideshow</strong> est un projet permettant de générer un diaporama à partir d'un album Google Photos. Des changements au niveau de l'API ont forcé l'arrêt de ce projet.",
      archived: true,
    },
  ]);
}
