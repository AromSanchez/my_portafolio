/**
 * Capa de acceso al contenido ("API local").
 * Todo el texto del sitio vive en /src/data/*.json; los componentes solo leen desde aquí.
 */
import siteData from '../data/site.json';
import projectsData from '../data/projects.json';
import stackData from '../data/stack.json';
import experienceData from '../data/experience.json';
import type { ExperienceItem, Project, Site, StackGroup } from '../types';

export const site = siteData as Site;
export const projects = projectsData as Project[];
export const stack = stackData as StackGroup[];
export const experience = experienceData as ExperienceItem[];

/** Colecciones expuestas como JSON en /api/<nombre>.json */
export const collections = { site, projects, stack, experience } as const;
export type CollectionName = keyof typeof collections;
