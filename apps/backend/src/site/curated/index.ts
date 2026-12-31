import areas from "./areas.json";
import projects from "./projects.json";
import services from "./services.json";

/**
 * Designed page content for a few projects, services and research areas, keyed by slug.
 * It was written with the redesign from the CMS text of 30 December 2026. An admin can turn it
 * off per project or service (editorLayout), and entries without one show their editor content.
 */
export type DesignedProject = { title: string; lede: string; facts?: [string, string][]; demo?: string } & Record<string, unknown>;
export type DesignedService = { id: string; name: string; need: string; short: string; text: string; groups: unknown[]; fig?: string; find?: string } & Record<string, unknown>;
export type DesignedArea = { slug: string; lead: string; intro: string; focus: string[]; way: string[]; road: unknown[] };

type Entry = { slug: string; editorLayout?: boolean };

const PROJECTS = projects as unknown as Record<string, DesignedProject | undefined>;
const SERVICES = services as unknown as DesignedService[];

export const DESIGNED_AREAS = areas as unknown as DesignedArea[];

export const hasDesignedProject = (slug?: string) => Boolean(slug && Object.hasOwn(PROJECTS, slug));
export const hasDesignedService = (slug?: string) => SERVICES.some((s) => s.id === slug);

export const designedProject = (p: Entry) => (p.editorLayout || !hasDesignedProject(p.slug) ? undefined : PROJECTS[p.slug]);
export const designedService = (s: Entry) => (s.editorLayout ? undefined : SERVICES.find((c) => c.id === s.slug));
