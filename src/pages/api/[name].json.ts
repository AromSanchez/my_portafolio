import type { APIRoute, GetStaticPaths } from 'astro';
import { collections, type CollectionName } from '../../lib/content';

/**
 * API local de solo lectura generada en el build:
 *   /api/site.json · /api/projects.json · /api/stack.json · /api/trajectory.json · /api/experience.json · /api/education.json
 * Útil para consumir el contenido desde otra app o para depurar.
 */
export const getStaticPaths = (() =>
  (Object.keys(collections) as CollectionName[]).map((name) => ({
    params: { name },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const data = collections[params.name as CollectionName];
  return new Response(JSON.stringify(data, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
