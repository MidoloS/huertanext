import { formatearValor, type Rango, type TipoMetrica } from "@/lib/db";

const ARCO = "M 10 50 A 40 40 0 0 1 90 50";

/**
 * Medidor semicircular. Verde si el valor está dentro del rango asignado,
 * rojo si está fuera. Al pasar el mouse (o con foco) muestra el rango.
 */
export const Medidor = ({
  tipo,
  rango,
  valor,
}: {
  tipo: TipoMetrica;
  rango: Rango;
  valor: number | undefined;
}) => {
  const { valorInicial: min, valorFinal: max } = rango;
  const margen = (max - min) * 0.5 || 1;
  const desde = min - margen;
  const hasta = max + margen;
  const pct = (v: number) => Math.min(1, Math.max(0, (v - desde) / (hasta - desde))) * 100;

  const hayValor = valor !== undefined;
  const dentro = hayValor && valor >= min && valor <= max;
  const color = !hayValor ? "#d4d4d8" : dentro ? "#059669" : "#dc2626";

  const iniBanda = pct(min);
  const finBanda = pct(max);

  return (
    <div
      tabIndex={0}
      className="group relative border rounded-lg bg-white p-3 flex flex-col items-center outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
    >
      <p className="text-xs sm:text-sm font-medium text-zinc-700 text-center leading-tight min-h-[2lh] sm:min-h-0">{tipo.nombre}</p>
      <svg viewBox="0 0 100 58" className="w-full max-w-[160px]">
        <path d={ARCO} fill="none" stroke="#f4f4f5" strokeWidth="10" pathLength={100} />
        {/* Banda del rango aceptable */}
        <path
          d={ARCO}
          fill="none"
          stroke="#a7f3d0"
          strokeWidth="10"
          pathLength={100}
          strokeDasharray={`0 ${iniBanda} ${finBanda - iniBanda} 100`}
        />
        {/* Valor actual */}
        <path
          d={ARCO}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${hayValor ? pct(valor) : 0} 100`}
          style={{ transition: "stroke-dasharray 600ms ease, stroke 300ms" }}
        />
      </svg>
      <p className="text-xl sm:text-2xl font-bold -mt-4 whitespace-nowrap" style={{ color }}>
        {hayValor ? formatearValor(valor) : "—"}
        <span className="text-sm font-normal text-zinc-500 ml-1">{tipo.unidad}</span>
      </p>
      <span
        className={`mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
          !hayValor ? "bg-zinc-100 text-zinc-500" : dentro ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
        }`}
      >
        {!hayValor ? "Sin lecturas" : dentro ? "En rango" : "Fuera de rango"}
      </span>

      {/* Tooltip con el rango configurado */}
      <div
        role="tooltip"
        className="pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100 transition-opacity absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-10 w-max max-w-[220px] rounded-md bg-zinc-900 text-zinc-50 text-xs px-3 py-2 shadow-lg"
      >
        <p className="font-medium">{rango.nombre}</p>
        <p>
          Valor inicial: {formatearValor(min)} {tipo.unidad}
        </p>
        <p>
          Valor final: {formatearValor(max)} {tipo.unidad}
        </p>
      </div>
    </div>
  );
};
