import "server-only";

import { cookies, headers } from "next/headers";
import { cache } from "react";

import { makeTranslator } from "./engine";
import pairs from "./pairs.json";
import { TO_EN, TO_ID } from "./patterns";

export type Lang = "en" | "id";

export const LANG_COOKIE = "lang";

/** The visitor's choice; before they choose, Indonesian browsers get Indonesian and everyone else English. */
export const getLang = cache(async (): Promise<Lang> => {
  const chosen = (await cookies()).get(LANG_COOKIE)?.value;
  if (chosen === "en" || chosen === "id") return chosen;
  return /^\s*(id|in|ms)\b/i.test((await headers()).get("accept-language") ?? "") ? "id" : "en";
});

const build = (lang: Lang) => {
  // A third entry limits a pair to one direction: "en" only when showing English, "id" only when showing Indonesian.
  const map = Object.fromEntries((pairs as string[][]).flatMap(([en, id, only]) => (only && only !== lang ? [] : [lang === "id" ? [en, id] : [id, en]])));
  return { map, patterns: lang === "id" ? TO_ID : TO_EN };
};
const DICTS = { en: build("en"), id: build("id") };
const T = { en: makeTranslator(DICTS.en.map, DICTS.en.patterns), id: makeTranslator(DICTS.id.map, DICTS.id.patterns) };

export const dictionary = (lang: Lang) => DICTS[lang];
export const translator = (lang: Lang) => T[lang];
export const getT = async () => T[await getLang()];

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (m) => ENTITIES[m]);
const encode = (s: string) => s.replace(/&(?![#\w]+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Translates the text and the spoken labels in a piece of the site's own markup. */
export function translateHtml(html: string, lang: Lang): string {
  const t = T[lang];
  const say = (text: string) => {
    const plain = decode(text);
    const out = t(plain);
    return out === plain ? text : encode(out);
  };
  return html
    .split(/(<[^>]*>)/)
    .map((part, i) =>
      i % 2
        ? part.replace(/ (aria-label|placeholder|title|alt)="([^"]*)"/g, (_, name, value) => ` ${name}="${say(value)}"`).replace(/ lang="id"/g, ` lang="${lang}"`)
        : say(part),
    )
    .join("");
}
