"use client";

import { ConfirmarDialog } from "@/components/dialogs/confirmar";
import { HuertaDialog } from "@/components/dialogs/huerta";
import { Paginacion, usePaginacion } from "@/components/Paginacion";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { actualizar, useUsuarioActual, type Huerta } from "@/lib/db";
import Link from "next/link";
import { useMemo, useState } from "react";

const FONDOS = [
  "from-emerald-600 to-lime-500",
  "from-green-700 to-emerald-400",
  "from-lime-600 to-yellow-400",
  "from-teal-600 to-emerald-400",
  "from-emerald-800 to-green-500",
];

const fondo = (id: string) =>
  FONDOS[id.split("").reduce((t, c) => t + c.charCodeAt(0), 0) % FONDOS.length];

const GardenCard = ({
  huerta,
  onEditar,
  onEliminar,
}: {
  huerta: Huerta;
  onEditar: () => void;
  onEliminar: () => void;
}) => (
  <div className="w-full rounded-lg bg-white border-zinc-200 border shadow-sm relative flex flex-col">
    <Link href={`/panel/huertas/${huerta.id}`}>
      <div className={`rounded-t-lg h-28 bg-gradient-to-br ${fondo(huerta.id)} flex items-center justify-center`}>
        <i className="fi fi-sr-bag-seedling text-5xl text-white/80 flex"></i>
      </div>
    </Link>
    {/* modal={false}: evita que el body quede bloqueado al abrir un Dialog desde el menú */}
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-10 w-10 absolute top-0 right-0 bg-zinc-50 m-3">
          <i className="fi fi-rr-menu-dots text-lg flex items-center"></i>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEditar}>
          <i className="fi fi-rr-pencil mr-2 flex items-center"></i>
          Editar
        </DropdownMenuItem>
        <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={onEliminar}>
          <i className="fi fi-sr-trash mr-2 flex items-center"></i>
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <div className="p-4 flex flex-col gap-2 flex-1">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/panel/huertas/${huerta.id}`}>
          <h2 className="font-medium text-lg hover:underline break-words">{huerta.nombre}</h2>
        </Link>
        <div className="flex items-center border px-3 py-1 rounded-md text-sm w-fit shrink-0">
          <i className="fi fi-sr-marker mr-2 text-zinc-800 flex items-center"></i>
          {huerta.ubicacion}
        </div>
      </div>
      <p className="text-zinc-600 text-sm flex-1">
        {huerta.descripcion.length <= 150 ? huerta.descripcion : `${huerta.descripcion.slice(0, 150)}...`}
      </p>
      <div className="flex items-center justify-between pt-2 text-sm">
        <span className="text-zinc-500">
          {huerta.sectores.length} {huerta.sectores.length === 1 ? "sector" : "sectores"}
        </span>
        <Link href={`/panel/huertas/${huerta.id}`} className="font-medium text-emerald-700 hover:underline">
          Ver en vivo →
        </Link>
      </div>
    </div>
  </div>
);

export default function Huertas() {
  const { db, usuario } = useUsuarioActual();
  const [formAbierto, setFormAbierto] = useState(false);
  const [editando, setEditando] = useState<Huerta | null>(null);
  const [aEliminar, setAEliminar] = useState<Huerta | null>(null);

  // Solo las huertas propias, las más nuevas primero.
  const huertas = useMemo(
    () =>
      (db?.huertas ?? [])
        .filter((h) => h.usuarioId === usuario?.id)
        .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn)),
    [db, usuario]
  );
  const paginacion = usePaginacion(huertas, 6);

  if (!db || !usuario) return null;

  const eliminar = (huerta: Huerta) =>
    actualizar((d) => {
      const lecturas = { ...d.lecturas };
      huerta.sectores.forEach((s) => delete lecturas[s.id]);
      return { ...d, huertas: d.huertas.filter((h) => h.id !== huerta.id), lecturas };
    });

  return (
    <>
      <div className="flex justify-end">
        <Button
          // Mobile: botón fijo abajo, siempre a mano. Desde sm: arriba a la derecha.
          className="fixed bottom-4 inset-x-4 z-40 h-12 shadow-lg sm:static sm:h-10 sm:shadow-none sm:mb-4 sm:w-auto"
          onClick={() => {
            setEditando(null);
            setFormAbierto(true);
          }}
        >
          <i className="fi fi-rr-plus mr-2 flex items-center"></i>
          Nueva huerta
        </Button>
      </div>

      {huertas.length === 0 ? (
        <p className="text-zinc-500 pb-20 sm:pb-0">No hay huertas para mostrar. Agregá una para empezar a monitorearla.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginacion.visibles.map((h) => (
              <GardenCard
                key={h.id}
                huerta={h}
                onEditar={() => {
                  setEditando(h);
                  setFormAbierto(true);
                }}
                onEliminar={() => setAEliminar(h)}
              />
            ))}
          </div>
          {/* Espacio para que el botón fijo no tape la paginación en mobile */}
          <div className="pb-20 sm:pb-0">
            <Paginacion {...paginacion} />
          </div>
        </>
      )}

      <HuertaDialog
        abierto={formAbierto}
        onCerrar={() => setFormAbierto(false)}
        huerta={editando}
        usuarioId={usuario.id}
      />
      <ConfirmarDialog
        abierto={aEliminar !== null}
        onCerrar={() => setAEliminar(null)}
        onConfirmar={() => aEliminar && eliminar(aEliminar)}
        titulo="Eliminar huerta"
        descripcion={
          <>
            ¿Seguro que querés eliminar <strong>{aEliminar?.nombre}</strong>? Se eliminan
            también sus {aEliminar?.sectores.length ?? 0} sectores y el historial de lecturas.
          </>
        }
      />
    </>
  );
}
