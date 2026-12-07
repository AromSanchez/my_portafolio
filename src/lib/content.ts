/**
 * Capa de acceso al contenido ("API local").
 * Todo el texto del sitio vive en /src/data/*.json; los componentes solo leen desde aquí.
 */
import siteData from '../data/site.json';
import projectsData from '../data/projects.json';
import stackData from '../data/stack.json';
import trajectoryData from '../data/trajectory.json';
import experienceData from '../data/experience.json';
import educationData from '../data/education.json';
import type { EducationItem, ExperienceItem, Project, Site, StackGroup, TrajectoryItem } from '../types';

export const site = siteData as Site;
export const projects = projectsData as Project[];
export const stack = stackData as StackGroup[];
export const trajectory = trajectoryData as TrajectoryItem[];
export const experience = experienceData as ExperienceItem[];
export const education = educationData as EducationItem[];

/** Colecciones expuestas como JSON en /api/<nombre>.json */
export const collections = { site, projects, stack, trajectory, experience, education } as const;
export type CollectionName = keyof typeof collections;
