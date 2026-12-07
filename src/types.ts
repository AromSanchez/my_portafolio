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
    experience: SectionCopy;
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
  abbr: string;
  sub: string;
  /** Color del cuadrito del logo. */
  color: string;
  /** Color del texto del logo (por defecto blanco). */
  textColor?: string;
}

export interface StackGroup {
  group: string;
  items: StackItem[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  summary: string;
  highlights: string[];
  tags: string[];
}
