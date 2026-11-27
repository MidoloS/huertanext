/**
 * Genera app/flaticon-subset.css con SOLO los iconos Flaticon que el codigo usa.
 *
 * Motivo: `@import "~@flaticon/flaticon-uicons/css/all/all"` traia las 9 familias
 * completas (~1,18 MB, 28.387 selectores) y Tailwind no puede purgar CSS de
 * terceros que entra por @import.
 *
 * Volver a correr con `node scripts/flaticon-subset.mjs` despues de agregar o
 * quitar iconos `fi-xx-*` en el codigo.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const PKG = path.join(ROOT, "node_modules/@flaticon/flaticon-uicons/css");
const SRC_DIRS = ["app", "components", "lib"];
const OUT = path.join(ROOT, "app/flaticon-subset.css");

// Familias del paquete, sin los bundles "all".
const FAMILIES = [
  "regular/rounded", "regular/straight",
  "solid/rounded", "solid/straight",
  "bold/rounded", "bold/straight",
  "thin/rounded", "thin/straight",
  "brands/all",
];

// 1. Juntar las clases fi-* que aparecen en el codigo.
const used = new Set();
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) walk(fp);
    else if (/\.(tsx?|jsx?|mdx)$/.test(e.name))
      for (const m of fs.readFileSync(fp, "utf8").matchAll(/\bfi-[a-z]+-[a-z0-9-]+/g))
        used.add(m[0]);
  }
};
for (const d of SRC_DIRS) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));

// 2. Por cada familia, quedarse con el @font-face, la regla base y los iconos usados.
const chunks = [];
const found = new Set();
for (const fam of FAMILIES) {
  const file = path.join(PKG, `${fam}.css`);
  if (!fs.existsSync(file)) continue;
  // Las url() del paquete son relativas a css/<familia>/; se reescriben a una
  // request de modulo para que webpack las resuelva desde app/.
  const css = fs.readFileSync(file, "utf8")
    .replace(/url\(\.\.\//g, "url(~@flaticon/flaticon-uicons/css/");

  const fontFace = css.match(/@font-face\{[^}]*\}/)?.[0];
  const base = css.match(/i\[class\^=fi-[a-z]+-\][^{]*\{[^}]*\}/)?.[0];
  if (!fontFace || !base) continue;

  const icons = [];
  for (const name of used) {
    if (found.has(name)) continue;
    const rule = css.match(
      new RegExp(`\.${name.replace(/-/g, "\-")}:before\{content:"[^"]*"\}`)
    )?.[0];
    if (rule) { icons.push(rule); found.add(name); }
  }
  if (!icons.length) continue;

  icons.sort();
  chunks.push(`/* ${fam} - ${icons.length} icono(s) */\n${fontFace}\n${base}\n${icons.join("\n")}`);
}

const missing = [...used].filter((n) => !found.has(n));
if (missing.length) {
  console.error("ERROR: clases fi-* sin definicion en el paquete:", missing.join(", "));
  process.exit(1);
}

const header = `/* GENERADO POR scripts/flaticon-subset.mjs - NO EDITAR A MANO.\n`
  + `   ${found.size} icono(s) en uso. Regenerar: node scripts/flaticon-subset.mjs */\n`;
fs.writeFileSync(OUT, header + chunks.join("\n\n") + "\n");
console.log(`ok ${found.size} iconos, ${chunks.length} familia(s), ${fs.statSync(OUT).size} bytes -> app/flaticon-subset.css`);
