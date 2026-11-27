"use client";

import { Input } from "@/components/ui/input";
import { actualizar, MAX_SECTORES, uid, useDb, type Huerta } from "@/lib/db";
import { useEffect, useState } from "react";
import { Campo, FormularioDialog } from "./formulario";

/** Alta de un sector dentro de una huerta (máximo MAX_SECTORES). */
export const SectorDialog = ({
  abierto,
  onCerrar,
  huerta,
}: {
  abierto: boolean;
  onCerrar: () => void;
  huerta: Huerta;
}) => {
  const db = useDb();
  const [nombre, setNombre] = useState("");
  const [cultivos, setCultivos] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    setNombre("");
    setCultivos("");
    setClave("");
    setError(null);
  }, [abierto]);

  const guardar = () => {
    if (!db) return;
    const listaCultivos = cultivos.split(",").map((c) => c.trim()).filter(Boolean);
    if (!nombre.trim() || listaCultivos.length === 0 || !clave.trim())
      return setError("Nombre, al menos un cultivo y clave de centralizador son obligatorios.");
    if (huerta.sectores.length >= MAX_SECTORES)
      return setError(`Una huerta puede tener como máximo ${MAX_SECTORES} sectores.`);
    const claveUsada = db.huertas
      .flatMap((h) => h.sectores)
      .some((s) => s.clave.toLowerCase() === clave.trim().toLowerCase());
    if (claveUsada)
      return setError("Esa clave de centralizador ya está vinculada a otro sector.");

    actualizar((d) => ({
      ...d,
      huertas: d.huertas.map((h) =>
        h.id === huerta.id
          ? {
              ...h,
              sectores: [
                ...h.sectores,
                { id: uid(), nombre: nombre.trim(), cultivos: listaCultivos, clave: clave.trim().toUpperCase(), rangoIds: [] },
              ],
            }
          : h
      ),
    }));
    onCerrar();
  };

  return (
    <FormularioDialog
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Agregar sector"
      descripcion={`Sector ${huerta.sectores.length + 1} de ${MAX_SECTORES} para ${huerta.nombre}.`}
      textoGuardar="Agregar"
      error={error}
      onGuardar={guardar}
    >
      <Campo id="s-nombre" label="Nombre">
        <Input id="s-nombre" placeholder="Ej: Sector C — Lechugas" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </Campo>
      <Campo id="s-cultivos" label="Cultivos" ayuda="Separados por coma.">
        <Input id="s-cultivos" placeholder="Lechuga, Rúcula" value={cultivos} onChange={(e) => setCultivos(e.target.value)} />
      </Campo>
      <Campo id="s-clave" label="Clave de centralizador" ayuda="Identifica al dispositivo IoT que envía las lecturas del sector.">
        <Input id="s-clave" placeholder="CTR-XXX-000" value={clave} onChange={(e) => setClave(e.target.value)} />
      </Campo>
    </FormularioDialog>
  );
};
