"use client";

import { ConfirmarDialog } from "@/components/dialogs/confirmar";
import { UsuarioDialog } from "@/components/dialogs/usuario";
import { Paginacion, usePaginacion } from "@/components/Paginacion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { actualizar, formatearFecha, useUsuarioActual, type Usuario } from "@/lib/db";
import { useState } from "react";

export default function Usuarios() {
  const { db, usuario: actual } = useUsuarioActual();
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [formAbierto, setFormAbierto] = useState(false);
  const [aEliminar, setAEliminar] = useState<Usuario | null>(null);

  const usuarios = db?.usuarios ?? [];
  const paginacion = usePaginacion(usuarios, 5);

  if (!db) return null;

  const nombreRol = (rolId: string) =>
    db.roles.find((r) => r.id === rolId)?.nombre ?? "Sin rol";

  const eliminar = (u: Usuario) =>
    actualizar((d) => ({ ...d, usuarios: d.usuarios.filter((x) => x.id !== u.id) }));

  return (
    <>
      <div className="flex justify-end">
        <Button
          className="mb-4 w-full sm:w-auto"
          onClick={() => {
            setEditando(null);
            setFormAbierto(true);
          }}
        >
          <i className="fi fi-sr-user-add mr-2"></i>
          Agregar usuario
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader className="bg-zinc-100">
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead className="hidden md:table-cell">Email</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead className="hidden lg:table-cell">Alta</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white">
            {paginacion.visibles.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">
                  {u.nombre}
                  {u.id === actual?.id && (
                    <span className="ml-2 text-xs text-zinc-400">(vos)</span>
                  )}
                  <p className="md:hidden text-xs font-normal text-zinc-500 break-all">{u.email}</p>
                </TableCell>
                <TableCell className="hidden md:table-cell">{u.email}</TableCell>
                <TableCell>
                  <Badge variant="outline">{nombreRol(u.rolId)}</Badge>
                </TableCell>
                <TableCell className="hidden lg:table-cell">{formatearFecha(u.creadoEn)}</TableCell>
                <TableCell className="text-right whitespace-nowrap space-x-2">
                  <Button
                    variant="outline"
                    className="h-10 w-10"
                    title="Editar"
                    onClick={() => {
                      setEditando(u);
                      setFormAbierto(true);
                    }}
                  >
                    <i className="fi fi-rr-pencil text-lg flex items-center text-zinc-800"></i>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 w-10"
                    title={u.id === actual?.id ? "No podés eliminar tu propio usuario" : "Eliminar"}
                    disabled={u.id === actual?.id}
                    onClick={() => setAEliminar(u)}
                  >
                    <i className="fi fi-sr-trash text-lg flex items-center text-zinc-800"></i>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Paginacion {...paginacion} />

      <UsuarioDialog
        abierto={formAbierto}
        onCerrar={() => setFormAbierto(false)}
        usuario={editando}
      />
      <ConfirmarDialog
        abierto={aEliminar !== null}
        onCerrar={() => setAEliminar(null)}
        onConfirmar={() => aEliminar && eliminar(aEliminar)}
        titulo="Eliminar usuario"
        descripcion={
          <>
            ¿Seguro que querés eliminar a <strong>{aEliminar?.nombre}</strong>? Esta
            acción no se puede deshacer.
          </>
        }
      />
    </>
  );
}
