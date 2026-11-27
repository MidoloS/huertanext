import type { DB, Lectura, Rango, Sector } from "./db";
import { actualizar, MAX_LECTURAS_POR_SECTOR, uid } from "./db";

/**
 * Simula el dispositivo IoT (centralizador) de un sector: genera la próxima
 * lectura de una métrica a partir de la anterior y del rango asignado.
 *
 * El valor tiende a volver al centro del rango, con ruido; cada tanto se
 * dispara fuera del rango para que en la demo se vea el medidor en rojo.
 */
export const siguienteValor = (anterior: number | undefined, rango: Rango) => {
  const { valorInicial: min, valorFinal: max } = rango;
  const centro = (min + max) / 2;
  const ancho = max - min || 1;
  const base = anterior ?? centro;

  let valor =
    base + (centro - base) * 0.35 + (Math.random() - 0.5) * ancho * 0.45;

  if (Math.random() < 0.15) {
    const desvio = ancho * (0.1 + Math.random() * 0.3);
    valor = Math.random() < 0.5 ? min - desvio : max + desvio;
  }

  const decimales = ancho >= 100 ? 0 : ancho >= 5 ? 1 : 2;
  return Number(valor.toFixed(decimales));
};

/** Una lectura nueva por cada rango asignado al sector. */
export const generarLecturas = (
  rangos: Rango[],
  previas: Lectura[],
  fecha: Date
): Lectura[] =>
  rangos.map((rango) => {
    const anterior = previas.find((l) => l.tipoMetricaId === rango.tipoMetricaId);
    return {
      id: uid(),
      tipoMetricaId: rango.tipoMetricaId,
      valor: siguienteValor(anterior?.valor, rango),
      capturadaEn: fecha.toISOString(),
    };
  });

// ---------------------------------------------------------------------------
// Captura periódica (corre en todo el panel mientras haya un gestor logueado)
// ---------------------------------------------------------------------------

export const INTERVALO_MS = 5000;

const rangosDelSector = (db: DB, sector: Sector) =>
  sector.rangoIds
    .map((id) => db.rangos.find((r) => r.id === id))
    .filter((r): r is Rango => Boolean(r));

/**
 * Simula una tanda de lecturas de los centralizadores de todas las huertas
 * del usuario. Si un sector no tiene historial, lo completa con lecturas
 * "pasadas" para que la tabla no arranque vacía.
 */
export const capturarLecturas = (usuarioId: string) =>
  actualizar((d) => {
    const ahora = Date.now();
    const lecturas = { ...d.lecturas };
    let cambio = false;

    for (const huerta of d.huertas) {
      if (huerta.usuarioId !== usuarioId) continue;
      for (const sector of huerta.sectores) {
        const rangos = rangosDelSector(d, sector);
        if (rangos.length === 0) continue;
        let previas = lecturas[sector.id] ?? [];

        // Evita lecturas duplicadas (StrictMode, dos pestañas abiertas, etc.).
        const ultima = previas[0] ? new Date(previas[0].capturadaEn).getTime() : 0;
        if (ahora - ultima < INTERVALO_MS - 1000) continue;

        if (previas.length === 0)
          for (let k = 6; k >= 1; k--)
            previas = [...generarLecturas(rangos, previas, new Date(ahora - k * INTERVALO_MS)), ...previas];

        lecturas[sector.id] = [...generarLecturas(rangos, previas, new Date(ahora)), ...previas].slice(
          0,
          MAX_LECTURAS_POR_SECTOR
        );
        cambio = true;
      }
    }
    return cambio ? { ...d, lecturas } : d;
  });
