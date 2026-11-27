"use client";

import { actualizar, formatearValor, useUsuarioActual, type Huerta, type Sector } from "@/lib/db";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FormularioDialog } from "./formulario";

/**
 * Asigna rangos de métrica a un sector. Regla: un sector no puede tener dos
 * rangos del mismo tipo de métrica.
 */
export const AsignarRangosDialog = ({
  abierto,
  onCerrar,
  huerta,
  sector,
}: {
  abierto: boolean;
  onCerrar: () => void;
  huerta: Huerta;
  sector: Sector | null;
}) => {
  const { db, usuario } = useUsuarioActual();
  const [seleccion, setSeleccion] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto || !sector) return;
    setSeleccion(sector.rangoIds);
    setError(null);
  }, [abierto, sector]);

  if (!db || !usuario || !sector) return null;

  const rangos = db.rangos.filter((r) => r.usuarioId === usuario.id);

  const tiposDuplicados = db.tiposMetrica.filter(
    (t) => rangos.filter((r) => seleccion.includes(r.id) && r.tipoMetricaId === t.id).length > 1
  );

  const alternar = (id: string) => {
    setError(null);
    setSeleccion((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const guardar = () => {
    if (tiposDuplicados.length > 0)
      return setError(
        `Un sector no puede tener dos rangos del mismo tipo de métrica: ${tiposDuplicados
          .map((t) => t.nombre)
          .join(", ")}.`
      );
    actualizar((d) => ({
      ...d,
      huertas: d.huertas.map((h) =>
        h.id === huerta.id
          ? { ...h, sectores: h.sectores.map((s) => (s.id === sector.id ? { ...s, rangoIds: seleccion } : s)) }
          : h
      ),
    }));
    onCerrar();
  };

  return (
    <FormularioDialog
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={`Rangos de ${sector.nombre}`}
      descripcion="Elegí qué rangos aplican al sector. Se permite un rango por tipo de métrica."
      error={error}
      onGuardar={guardar}
    >
      {rangos.length === 0 ? (
        <p className="text-sm text-zinc-500">
          No tenés rangos creados.{" "}
          <Link href="/panel/rangos" className="underline">
            Crear rangos
          </Link>
        </p>
      ) : (
        <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
          {db.tiposMetrica.map((tipo) => {
            const delTipo = rangos.filter((r) => r.tipoMetricaId === tipo.id);
            if (delTipo.length === 0) return null;
            const duplicado = tiposDuplicados.some((t) => t.id === tipo.id);
            return (
              <fieldset
                key={tipo.id}
                className={`border rounded-md p-3 ${duplicado ? "border-red-300 bg-red-50" : "bg-white"}`}
              >
                <legend className="text-sm font-medium px-1">{tipo.nombre}</legend>
                {delTipo.map((r) => (
                  <label key={r.id} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-emerald-700"
                      checked={seleccion.includes(r.id)}
                      onChange={() => alternar(r.id)}
                    />
                    <span>{r.nombre}</span>
                    <span className="text-zinc-500 ml-auto">
                      {formatearValor(r.valorInicial)} – {formatearValor(r.valorFinal)} {tipo.unidad}
                    </span>
                  </label>
                ))}
                {duplicado && (
                  <p className="text-xs text-red-700 mt-1">Elegí solo un rango de este tipo.</p>
                )}
              </fieldset>
            );
          })}
        </div>
      )}
    </FormularioDialog>
  );
};
