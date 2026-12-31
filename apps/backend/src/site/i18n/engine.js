/**
 * Translates one piece of interface text. Used by the server for page markup and, as
 * source text, by the browser for everything the page scripts draw, so it must not
 * refer to anything outside its own body.
 */
export function makeTranslator(map, patterns) {
  const rules = patterns.map(([source, out]) => [new RegExp(source), out]);
  return function t(raw) {
    const text = raw.replace(/\s+/g, " ").trim();
    if (!text) return raw;
    let found = Object.prototype.hasOwnProperty.call(map, text) ? map[text] : undefined;
    for (let i = 0; found === undefined && i < rules.length; i++) {
      const m = text.match(rules[i][0]);
      // $1 is kept as it is, {1} is translated too.
      if (m) found = rules[i][1].replace(/\$(\d)|\{(\d)\}/g, (_, keep, again) => (keep ? (m[keep] ?? "") : t(m[again] ?? "")));
    }
    // Lines of facts joined with a middle dot are translated one fact at a time.
    if (found === undefined && text.includes(" · ")) {
      const joined = text.split(" · ").map(t).join(" · ");
      if (joined !== text) found = joined;
    }
    if (found === undefined) return raw;
    return raw.slice(0, raw.length - raw.trimStart().length) + found + raw.slice(raw.trimEnd().length);
  };
}
