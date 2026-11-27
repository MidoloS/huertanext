"use client";

import { Input } from "@/components/ui/input";
import { actualizar, uid, type Huerta } from "@/lib/db";
import { useEffect, useState } from "react";
import { Campo, FormularioDialog } from "./formulario";

/** Alta (huerta = null) o edición de una huerta del usuario logueado. */
export const HuertaDialog = ({
  abierto,
  onCerrar,
  huerta,
  usuarioId,
}: {
  abierto: boolean;
  onCerrar: () => void;
  huerta: Huerta | null;
  usuarioId: string;
}) => {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    setNombre(huerta?.nombre ?? "");
    setDescripcion(huerta?.descripcion ?? "");
    setUbicacion(huerta?.ubicacion ?? "");
    setError(null);
  }, [abierto, huerta]);

  const guardar = () => {
    if (!nombre.trim() || !descripcion.trim() || !ubicacion.trim())
      return setError("Nombre, descripción y ubicación son obligatorios.");
    const datos = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      ubicacion: ubicacion.trim(),
    };
    actualizar((d) => ({
      ...d,
      huertas: huerta
        ? d.huertas.map((h) => (h.id === huerta.id ? { ...h, ...datos } : h))
        : [
            ...d.huertas,
            { id: uid(), ...datos, usuarioId, creadoEn: new Date().toISOString(), sectores: [] },
          ],
    }));
    onCerrar();
  };

  return (
    <FormularioDialog
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={huerta ? "Editar huerta" : "Nueva huerta"}
      textoGuardar={huerta ? "Guardar cambios" : "Crear"}
      error={error}
      onGuardar={guardar}
    >
      <Campo id="h-nombre" label="Nombre">
        <Input id="h-nombre" placeholder="Ej: Huerta del fondo" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </Campo>
      <Campo id="h-desc" label="Descripción">
        <textarea
          id="h-desc"
          rows={3}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="Qué se cultiva, cómo se riega…"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />
      </Campo>
      <Campo id="h-ubic" label="Ubicación">
        <Input id="h-ubic" placeholder="Ej: Lanús" value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} />
      </Campo>
    </FormularioDialog>
  );
};
