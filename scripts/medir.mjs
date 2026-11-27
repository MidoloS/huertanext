#!/usr/bin/env node
/**
 * Mediciones de rendimiento y accesibilidad con Lighthouse.
 *
 * Corre Lighthouse 5 veces sobre la misma URL en modo Navigation, dispositivo
 * Desktop, categorías Performance y Accessibility, y reporta mediana, mínimo y
 * máximo de cada métrica. El rango (mínimo–máximo) no es decorativo: las
 * métricas temporales son estocásticas y sensibles a la carga de la máquina,
 * así que la dispersión entre corridas es parte de lo que hay que reportar.
 *
 * Cómo ejecutarlo:
 *
 *   npm run build
 *   npm run start
 *   node scripts/medir.mjs http://localhost:3000/panel
 *
 * Opciones:
 *   --headed         abre Chrome visible (por defecto corre headless)
 *   --corridas=N     cambia la cantidad de corridas (por defecto 5)
 *
 * CONDICIONES DE MEDICIÓN — respetarlas o los números no son comparables:
 *   - Notebook enchufada a la corriente, no a batería (el gobernador de CPU
 *     baja la frecuencia cuando está a batería y eso ensucia FCP/LCP/TBT).
 *   - Resto de las aplicaciones cerradas: navegador, editor, Docker, Slack,
 *     y cualquier agente o proceso de fondo que consuma CPU.
 *   - Build de producción (`npm run build` + `npm run start`), NUNCA
 *     `npm run dev`: el servidor de desarrollo compila a demanda y agrega
 *     sobrecarga que no existe en producción.
 *   - Correr las 5 corridas seguidas, sin tocar la máquina en el medio.
 *
 * Aislamiento entre corridas: cada corrida levanta una instancia nueva de
 * Chrome con un perfil temporal limpio (sin caché, sin cookies, sin storage
 * heredado de la corrida anterior) y la cierra al terminar.
 *
 * Nota: chrome-launcher no está declarado en package.json porque viene
 * incluido como dependencia de lighthouse.
 */

import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";

const CORRIDAS_POR_DEFECTO = 5;
const PAUSA_ENTRE_CORRIDAS_MS = 2000;

/** Métricas a extraer de cada corrida, en el orden en que se reportan. */
const METRICAS = [
  { id: "fcp", etiqueta: "FCP", unidad: "ms", auditId: "first-contentful-paint" },
  { id: "lcp", etiqueta: "LCP", unidad: "ms", auditId: "largest-contentful-paint" },
  { id: "tbt", etiqueta: "TBT", unidad: "ms", auditId: "total-blocking-time" },
  { id: "si", etiqueta: "Speed Index", unidad: "ms", auditId: "speed-index" },
  { id: "performance", etiqueta: "Performance score", unidad: "/100", categoria: "performance" },
  { id: "accessibility", etiqueta: "Accessibility score", unidad: "/100", categoria: "accessibility" },
];

const argumentos = process.argv.slice(2);
const url = argumentos.find((arg) => !arg.startsWith("--"));
const headed = argumentos.includes("--headed");
const corridasArg = argumentos.find((arg) => arg.startsWith("--corridas="));
const corridas = corridasArg
  ? Number.parseInt(corridasArg.split("=")[1], 10)
  : CORRIDAS_POR_DEFECTO;

if (!url) {
  console.error("Falta la URL a medir.\n");
  console.error("  node scripts/medir.mjs http://localhost:3000/panel\n");
  console.error("Antes de correrlo: npm run build && npm run start");
  process.exit(1);
}

if (!Number.isInteger(corridas) || corridas < 1) {
  console.error(`Cantidad de corridas inválida: ${corridasArg}`);
  process.exit(1);
}

const config = {
  ...desktopConfig,
  settings: {
    ...desktopConfig.settings,
    onlyCategories: ["performance", "accessibility"],
    // false = Lighthouse limpia storage y caché del origen antes de navegar.
    disableStorageReset: false,
  },
};

const banderasChrome = [
  "--disable-extensions",
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-background-networking",
];

if (!headed) banderasChrome.push("--headless=new");

/** Corre Lighthouse una vez sobre una instancia limpia de Chrome. */
const medirUnaVez = async () => {
  const chrome = await launch({ chromeFlags: banderasChrome });
  try {
    const resultado = await lighthouse(
      url,
      { port: chrome.port, output: "json", logLevel: "error" },
      config
    );

    const lhr = resultado?.lhr;
    if (!lhr) throw new Error("Lighthouse no devolvió resultados.");
    if (lhr.runtimeError?.code && lhr.runtimeError.code !== "NO_ERROR") {
      throw new Error(`${lhr.runtimeError.code}: ${lhr.runtimeError.message}`);
    }

    const corrida = {};
    for (const metrica of METRICAS) {
      corrida[metrica.id] = metrica.categoria
        ? lhr.categories[metrica.categoria].score * 100
        : lhr.audits[metrica.auditId].numericValue;
    }
    return corrida;
  } finally {
    await chrome.kill();
  }
};

const mediana = (valores) => {
  const ordenados = [...valores].sort((a, b) => a - b);
  const medio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2
    ? ordenados[medio]
    : (ordenados[medio - 1] + ordenados[medio]) / 2;
};

const formatear = (valor) => valor.toFixed(0);

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const main = async () => {
  console.log(`URL:      ${url}`);
  console.log(`Corridas: ${corridas}`);
  console.log(`Chrome:   ${headed ? "visible" : "headless"}`);
  console.log(`Perfil:   temporal y limpio en cada corrida\n`);

  const resultados = [];

  for (let i = 1; i <= corridas; i++) {
    process.stdout.write(`Corrida ${i}/${corridas}... `);
    try {
      const corrida = await medirUnaVez();
      resultados.push(corrida);
      console.log(
        `ok (FCP ${corrida.fcp.toFixed(0)} ms, LCP ${corrida.lcp.toFixed(0)} ms)`
      );
    } catch (error) {
      console.log(`FALLÓ: ${error.message}`);
    }
    if (i < corridas) await esperar(PAUSA_ENTRE_CORRIDAS_MS);
  }

  if (resultados.length === 0) {
    console.error(
      "\nNinguna corrida terminó bien. ¿Está levantado el servidor (npm run start)?"
    );
    process.exit(1);
  }

  if (resultados.length < corridas) {
    console.warn(
      `\nAtención: solo ${resultados.length} de ${corridas} corridas terminaron bien.`
    );
  }

  console.log(`\n### Detalle por corrida\n`);
  console.log(
    `| Corrida | ${METRICAS.map((m) => `${m.etiqueta} (${m.unidad})`).join(" | ")} |`
  );
  console.log(`|---:|${METRICAS.map(() => "---:").join("|")}|`);
  resultados.forEach((corrida, indice) => {
    const celdas = METRICAS.map((m) => formatear(corrida[m.id]));
    console.log(`| ${indice + 1} | ${celdas.join(" | ")} |`);
  });

  console.log(`\n### Resumen (${resultados.length} corridas)\n`);
  console.log(`| Métrica | Mediana | Mínimo | Máximo |`);
  console.log(`|---|---:|---:|---:|`);
  for (const metrica of METRICAS) {
    const valores = resultados.map((corrida) => corrida[metrica.id]);
    const celdas = [
      mediana(valores),
      Math.min(...valores),
      Math.max(...valores),
    ].map((valor) => formatear(valor));
    console.log(
      `| ${metrica.etiqueta} (${metrica.unidad}) | ${celdas.join(" | ")} |`
    );
  }
  console.log("");
};

main().catch((error) => {
  console.error(`\nError inesperado: ${error.message}`);
  process.exit(1);
});
