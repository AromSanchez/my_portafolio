/** Tipos de los archivos JSON de /src/data. Si cambias la forma de un JSON, actualiza también su tipo aquí. */

export interface NavItem {
  label: string;
  href: string;
}

export interface ButtonLink {
  label: string;
  href: string;
  /** Botón relleno (acción principal). */
  primary?: boolean;
  /** Abre en una pestaña nueva. */
  external?: boolean;
}

export interface CodeField {
  key: string;
  value: string | string[];
}

export interface SectionCopy {
  title: string;
  sub?: string;
  text?: string;
}

export interface Site {
  lang: string;
  meta: { title: string; description: string };
  name: string;
  fullName: string;
  role: string;
  brandRole: string;
  nav: NavItem[];
  hero: {
    lead: string;
    buttons: ButtonLink[];
    code: { file: string; variable: string; fields: CodeField[]; comment: string };
  };
  sections: {
    projects: SectionCopy;
    stack: SectionCopy;
    trajectory: SectionCopy;
    experience: SectionCopy;
    education: SectionCopy;
    contact: SectionCopy;
  };
  contact: { email: string; buttons: ButtonLink[] };
  ui: {
    projectDetails: string;
    close: string;
    impact: string;
    architecture: string;
    technologies: string;
    demo: string;
    code: string;
    privateProject: string;
    toggleTheme: string;
    showMore: string;
    showLess: string;
  };
}

export interface ArchitectureNode {
  label: string;
  name: string;
}

export interface ProjectDetail {
  eyebrow: string;
  title: string;
  summary: string;
  impact: string[];
  architecture: { nodes: ArchitectureNode[]; note?: string };
  tags: string[];
}

export interface Project {
  /** Identificador único (sin espacios). Se usa para enlazar la tarjeta con su ventana de detalle. */
  id: string;
  title: string;
  summary: string;
  tags: string[];
  /** Enlaces públicos. Omítelos si el proyecto es privado. */
  links?: { demo?: string; code?: string };
  /** Si es `true` se muestra el candado en lugar de Demo y Código. */
  private?: boolean;
  privateNote?: string;
  detail: ProjectDetail;
}

export interface StackItem {
  name: string;
  /** Descripción breve de para qué se usa. */
  sub: string;
  /** Clave del logo en TechLogo.astro (p. ej. "react", "database", "cycle"). */
  logo: string;
}

export interface StackGroup {
  group: string;
  items: StackItem[];
}

export interface TrajectoryItem {
  /** Periodo académico o año (por ejemplo, "2026-2"). */
  period: string;
  title: string;
  /** Institución, curso o contexto. */
  org: string;
  summary: string;
  tags: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export interface EducationItem {
  period: string;
  title: string;
  institution: string;
  location?: string;
  /** Distintivo opcional, por ejemplo "Egresado". */
  status?: string;
  summary: string;
  tags: string[];
  icon: 'cap' | 'globe';
}
