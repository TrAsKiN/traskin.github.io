import { Project } from './project';

/** Operator bio — TrAsKiN's own words, used verbatim. */
export const BIO =
  'Curieux et passionné, je baigne dans le monde du développement web depuis ' +
  "plus de 15 ans. Autodidacte de nature, j'ai construit mes compétences par " +
  "l'expérimentation, la pratique et la formation continue, validées par des " +
  "certifications et diplômes. Cette démarche m'a permis de maîtriser un large " +
  'éventail de technologies web, du front-end au back-end, en passant par les ' +
  "bases de données. Toujours à l'affût des dernières innovations, je suis " +
  "enthousiaste à l'idée de mettre mes compétences au service de nouveaux défis.";

/** A social / contact channel. `display` is the human-readable handle. */
export interface Social {
  icon: string;
  label: string;
  url: string;
  display: string;
}

/** The operator's real channels — single source for socials & contact. */
export const SOCIALS: Social[] = [
  { icon: 'github', label: 'GitHub', url: 'https://github.com/TrAsKiN', display: 'github.com/TrAsKiN' },
  { icon: 'twitch', label: 'Twitch', url: 'https://www.twitch.tv/traskin', display: 'twitch.tv/traskin' },
  { icon: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/marchal-simon/', display: 'in/marchal-simon' },
  { icon: 'twitter-x', label: 'X / Twitter', url: 'https://twitter.com/notTrAsKiN', display: '@notTrAsKiN' },
];

/** Languages the operator works with. */
export const STACK = [
  'HTML',
  'CSS',
  'JavaScript',
  'TypeScript',
  'PHP',
  'SQL',
  'Lua',
];

/** A GitHub organisation surfaced on the Organisations page. */
export interface Org {
  /** GitHub login, used to filter the live repo list by owner. */
  login: string;
  /** Mono signage label, e.g. "ORG · FIVEM". */
  code: string;
  name: string;
  description: string;
  /** Optional badge image path; falls back to a monogram when absent. */
  badge?: string;
  meta: string[];
  status: 'active';
  url: string;
}

/**
 * Active projects shown as dossiers / manifest rows. `description` is the
 * original rich text, rendered as HTML by both ProjectRow and the dossier.
 */
export const ACTIVE_PROJECTS: Project[] = [
  {
    id: 'lsparadise',
    name: 'Los Santos Paradise',
    image: 'lsparadise.png',
    technologies: ['TypeScript', 'Lua', 'Angular', 'AdonisJS', 'Docker'],
    meta: 'FiveM',
    status: 'active',
    description:
      '<strong>Los Santos Paradise</strong> est un serveur de jeu de rôle ' +
      'francophone pour GTA V, modifié par mes soins et utilisant FiveM. Une ' +
      'nouvelle version du serveur, écrite en TypeScript et reliée à une API ' +
      'AdonisJS, est en préparation.',
    url: 'https://lsparadise.fr/',
  },
  {
    id: 'nikke-tools',
    name: 'Nikke Tools',
    image: 'nikke-tools.png',
    technologies: ['Angular', 'Material', 'NgRx Signals'],
    meta: 'Web app',
    status: 'active',
    description:
      '<strong>Nikke Tools</strong> est une application web pour le jeu ' +
      "mobile Nikke. Elle permet d'importer son compte, de suivre la " +
      'progression de ses personnages et de leur équipement, et de composer ' +
      'ses escouades.',
    url: 'https://nikke.traskin.net/fr/',
  },
  {
    id: 'quand-aerer',
    name: 'Quand Aérer',
    image: 'quand-aerer.png',
    technologies: ['Angular', 'Tailwind CSS', 'AdonisJS', 'PostgreSQL'],
    meta: 'Web app',
    status: 'active',
    description:
      '<strong>Quand Aérer</strong> indique quand ouvrir et quand fermer ses ' +
      'fenêtres pour rafraîchir son logement pendant une vague de chaleur. Le ' +
      'calcul combine les prévisions météo locales et un modèle thermique du ' +
      'logement.',
    url: 'https://quand-aerer.fr/',
  },
  {
    id: 'gerty',
    name: 'Gerty',
    image: 'gerty.png',
    technologies: ['AdonisJS', 'React', 'Inertia.js', 'Redis', 'Docker'],
    meta: 'Infra',
    status: 'active',
    description:
      '<strong>Gerty</strong> est un assistant de gestion de serveurs pour ' +
      'une infrastructure OVHcloud. Il surveille les machines, montre les ' +
      'liens entre les services et signale en priorité ce qui demande une ' +
      'intervention.',
    url: 'https://gerty.lunar-industries.org/',
  },
];

/** Archived projects — kept for the record, no longer maintained. */
export const ARCHIVED_PROJECTS: Project[] = [
  {
    id: 'owl-buvette',
    name: 'OWL Buvette',
    image: 'owl-buvette.png',
    technologies: ['Angular', 'Bootstrap'],
    status: 'archived',
    description:
      "<strong>OWL Buvette</strong> est un outil créé à l'origine pour le " +
      'streamer <a href="https://www.twitch.tv/fefegg" target="_blank" ' +
      'rel="noreferrer">Féfé</a> afin de suivre sur un seul écran les flux de ' +
      "son live et celui de l'Overwatch League.",
    url: 'https://traskin.github.io/owl-buvette/',
    sources: 'https://github.com/TrAsKiN/owl-buvette',
    archived: true,
  },
  {
    id: 'tech-watch',
    name: 'Tech Watch',
    image: 'tech-watch.png',
    technologies: ['Symfony', 'React.js', 'Bootstrap', 'API', 'Docker'],
    status: 'archived',
    description:
      "<strong>Tech Watch</strong> vous permet de regrouper toutes vos sources " +
      "d'informations en un seul endroit. Que ce soit des utilisateurs Twitter " +
      'que vous suivez assidûment ou des flux RSS que vous consultez ' +
      'régulièrement, vous pouvez créer et partager une liste personnalisée.',
    archived: true,
  },
  {
    id: 'slideshow',
    name: 'Slideshow',
    technologies: ['Angular', 'Bootstrap', 'Google API'],
    status: 'archived',
    description:
      '<strong>Slideshow</strong> est un projet permettant de générer un ' +
      "diaporama à partir d'un album Google Photos. Des changements au niveau " +
      "de l'API ont forcé l'arrêt de ce projet.",
    archived: true,
  },
];

/** GitHub organisations. The portfolio belongs to TrAsKiN; these are his orgs. */
export const ORGS: Org[] = [
  {
    login: 'lunar-industries',
    code: 'ORG · INFRA & WEB',
    name: 'Lunar Industries',
    badge: 'assets/lunar-industries-badge.png',
    description:
      'Organisation regroupant mes projets personnels et mon infrastructure de développement.',
    meta: ['web · tooling', 'Angular · Adonis · Docker'],
    status: 'active',
    url: 'https://github.com/lunar-industries',
  },
  {
    login: 'lsparadise',
    code: 'ORG · FIVEM',
    name: 'Los Santos Paradise',
    description:
      'Los Santos Paradise est un serveur FiveM francophone, modifié de A à Z.',
    meta: ['gaming · fivem', 'Lua · TS · Docker'],
    status: 'active',
    url: 'https://github.com/lsparadise',
  },
];

/** Project ids that mirror a repository — hidden from the open-source grid. */
export const PROJECT_REPO_IDS = [...ACTIVE_PROJECTS, ...ARCHIVED_PROJECTS].map(
  (project) => project.id,
);

/** Org logo: the explicit badge when set, else the public GitHub avatar. */
export function orgBadge(org: Org): string {
  return org.badge ?? `https://github.com/${org.login}.png`;
}
