import type { APIRoute } from "astro";
import { locales } from "../../i18n/config";
import { loadConcepts } from "../../lib/concepts";

// Machine-readable graph (for tooling, and later for the API: progress per concept).
export function getStaticPaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

export const GET: APIRoute = async ({ params }) => {
  const { graph } = await loadConcepts(params.lang!);
  return new Response(JSON.stringify(graph), { headers: { "Content-Type": "application/json" } });
};
