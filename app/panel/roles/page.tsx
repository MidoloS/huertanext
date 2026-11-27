"use client";

import { Campo, FormularioDialog } from "@/components/dialogs/formulario";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { actualizar, useDb, type Rol } from "@/lib/db";
import { useState } from "react";

const PERMISOS: Record<Rol["clave"], string> = {
  ADMIN: "Usuarios, roles y tipos de métrica",
  GESTOR: "Huertas, sectores, rangos y monitoreo en vivo",
};

export default function Roles() {
  const db = useDb();
  const [editando, setEditando] = useState<Rol | null>(null);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!db) return null;

  const abrir = (rol: Rol) => {
    setEditando(rol);
    setNombre(rol.nombre);
    setError(null);
  };

  const guardar = () => {
    if (!editando) return;
    const limpio = nombre.trim();
    if (!limpio) return setError("El nombre no puede estar vacío.");
    if (db.roles.some((r) => r.id !== editando.id && r.nombre.toLowerCase() === limpio.toLowerCase()))
      return setError("Ya existe un rol con ese nombre.");
    actualizar((d) => ({
      ...d,
      roles: d.roles.map((r) => (r.id === editando.id ? { ...r, nombre: limpio } : r)),
    }));
    setEditando(null);
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader className="bg-zinc-100">
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead className="hidden sm:table-cell">Clave</TableHead>
              <TableHead className="hidden md:table-cell">Accesos</TableHead>
              <TableHead>Usuarios</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white">
            {db.roles.map((rol) => (
              <TableRow key={rol.id}>
                <TableCell className="font-medium">{rol.nombre}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge variant="outline">{rol.clave}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell text-zinc-600">{PERMISOS[rol.clave]}</TableCell>
                <TableCell>{db.usuarios.filter((u) => u.rolId === rol.id).length}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" className="h-10 w-10" title="Editar nombre" onClick={() => abrir(rol)}>
                    <i className="fi fi-rr-pencil text-lg flex items-center text-zinc-800"></i>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <FormularioDialog
        abierto={editando !== null}
        onCerrar={() => setEditando(null)}
        titulo="Editar rol"
        descripcion="Solo se puede cambiar el nombre visible; los permisos dependen de la clave del rol."
        error={error}
        onGuardar={guardar}
      >
        <Campo id="rol-nombre" label="Nombre">
          <Input id="rol-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </Campo>
      </FormularioDialog>
    </>
  );
}
