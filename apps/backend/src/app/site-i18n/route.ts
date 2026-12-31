import { makeTranslator } from "@/site/i18n/engine";
import { dictionary } from "@/site/i18n/server";

/** The dictionary and translator as one script, loaded by every public page before anything is drawn. */
export function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("l") === "id" ? "id" : "en";
  const { map, patterns } = dictionary(lang);
  const body = `window.SITE_LANG=${JSON.stringify(lang)};window.t=(${makeTranslator.toString()})(${JSON.stringify(map)},${JSON.stringify(patterns)});`;
  return new Response(body, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=31536000, immutable" } });
}
