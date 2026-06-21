export type ProjectStatus = 'active' | 'archived' | 'standby';

export interface Project {
  id: string;
  name: string;
  image?: string;
  technologies: string[];
  description?: string;
  url?: string;
  sources?: string;
  stars?: number;
  archived?: boolean;
  /** Short mono tag shown in the manifest column (e.g. "FiveM", "Web app"). */
  meta?: string;
  /** Operational status light; defaults to active / archived from `archived`. */
  status?: ProjectStatus;
}
