"use client";

import { ConfirmarDialog } from "@/components/dialogs/confirmar";
import { Campo, FormularioDialog } from "@/components/dialogs/formulario";
import { Paginacion, usePaginacion } from "@/components/Paginacion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  actualizar,
  formatearFecha,
  formatearValor,
  uid,
  useUsuarioActual,
  type Rango,
} from "@/lib/db";
import { useMemo, useState } from "react";

export default function Rangos() {
  const { db, usuario } = useUsuarioActual();

  const [formAbierto, setFormAbierto] = useState(false);
  const [editando, setEditando] = useState<Rango | null>(null);
  const [nombre, setNombre] = useState("");
  const [inicial, setInicial] = useState("");
  const [final, setFinal] = useState("");
  const [tipoId, setTipoId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aEliminar, setAEliminar] = useState<Rango | null>(null);

  const rangos = useMemo(
    () =>
      (db?.rangos ?? [])
        .filter((r) => r.usuarioId === usuario?.id)
        .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn)),
    [db, usuario]
  );
  const paginacion = usePaginacion(rangos, 5);

  if (!db || !usuario) return null;

  const tipo = (id: string) => db.tiposMetrica.find((t) => t.id === id);

  const sectoresQueUsan = (rangoId: string) =>
    db.huertas.flatMap((h) => h.sectores).filter((s) => s.rangoIds.includes(rangoId));

  const abrir = (rango: Rango | null) => {
    setEditando(rango);
    setNombre(rango?.nombre ?? "");
    setInicial(rango ? String(rango.valorInicial) : "");
    setFinal(rango ? String(rango.valorFinal) : "");
    setTipoId(rango?.tipoMetricaId ?? "");
    setError(null);
    setFormAbierto(true);
  };

  const guardar = () => {
    if (!nombre.trim() || inicial === "" || final === "" || !tipoId)
      return setError("Todos los campos son obligatorios.");
    const vi = Number(inicial.replace(",", "."));
    const vf = Number(final.replace(",", "."));
    if (Number.isNaN(vi) || Number.isNaN(vf))
      return setError("Los valores deben ser numéricos.");
    if (vi >= vf)
      return setError("El valor inicial debe ser menor que el valor final.");
    if (editando && editando.tipoMetricaId !== tipoId && sectoresQueUsan(editando.id).length > 0)
      return setError(
        "No se puede cambiar el tipo de métrica de un rango asignado a sectores (podría duplicar el tipo en un sector)."
      );

    actualizar((d) => ({
      ...d,
      rangos: editando
        ? d.rangos.map((r) =>
            r.id === editando.id
              ? { ...r, nombre: nombre.trim(), valorInicial: vi, valorFinal: vf, tipoMetricaId: tipoId }
              : r
          )
        : [
            ...d.rangos,
            {
              id: uid(),
              nombre: nombre.trim(),
              valorInicial: vi,
              valorFinal: vf,
              tipoMetricaId: tipoId,
              usuarioId: usuario.id,
              creadoEn: new Date().toISOString(),
            },
          ],
    }));
    setFormAbierto(false);
  };

  // Al eliminar un rango también se desasigna de los sectores que lo usaban.
  const eliminar = (rango: Rango) =>
    actualizar((d) => ({
      ...d,
      rangos: d.rangos.filter((r) => r.id !== rango.id),
      huertas: d.huertas.map((h) => ({
        ...h,
        sectores: h.sectores.map((s) => ({
          ...s,
          rangoIds: s.rangoIds.filter((id) => id !== rango.id),
        })),
      })),
    }));

  const usosAEliminar = aEliminar ? sectoresQueUsan(aEliminar.id).length : 0;

  return (
    <>
      <div className="flex justify-end">
        <Button className="mb-4 w-full sm:w-auto" onClick={() => abrir(null)}>
          <i className="fi fi-rr-plus mr-2 flex items-center"></i>
          Nuevo rango
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader className="bg-zinc-100">
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead className="hidden sm:table-cell">Valor inicial</TableHead>
              <TableHead className="hidden sm:table-cell">Valor final</TableHead>
              <TableHead className="hidden md:table-cell">Tipo de métrica</TableHead>
              <TableHead className="hidden lg:table-cell">Creado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white">
            {paginacion.visibles.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-zinc-500 py-8">
                  Todavía no creaste rangos de métrica.
                </TableCell>
              </TableRow>
            )}
            {paginacion.visibles.map((r) => {
              const t = tipo(r.tipoMetricaId);
              return (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">
                    {r.nombre}
                    <p className="md:hidden text-xs font-normal text-zinc-500">
                      {t?.nombre}
                      <span className="sm:hidden">
                        {" · "}
                        {formatearValor(r.valorInicial)} – {formatearValor(r.valorFinal)} {t?.unidad}
                      </span>
                    </p>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell whitespace-nowrap">
                    {formatearValor(r.valorInicial)} {t?.unidad}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell whitespace-nowrap">
                    {formatearValor(r.valorFinal)} {t?.unidad}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant="outline">{t?.nombre ?? "—"}</Badge>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{formatearFecha(r.creadoEn)}</TableCell>
                  <TableCell className="text-right whitespace-nowrap space-x-2">
                    <Button variant="outline" className="h-10 w-10" title="Editar" onClick={() => abrir(r)}>
                      <i className="fi fi-rr-pencil text-lg flex items-center text-zinc-800"></i>
                    </Button>
                    <Button variant="outline" className="h-10 w-10" title="Eliminar" onClick={() => setAEliminar(r)}>
                      <i className="fi fi-sr-trash text-lg flex items-center text-zinc-800"></i>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <Paginacion {...paginacion} />

      <FormularioDialog
        abierto={formAbierto}
        onCerrar={() => setFormAbierto(false)}
        titulo={editando ? "Editar rango" : "Nuevo rango"}
        descripcion="Definí el intervalo de valores aceptables para un tipo de métrica."
        textoGuardar={editando ? "Guardar cambios" : "Crear"}
        error={error}
        onGuardar={guardar}
      >
        <Campo id="rg-nombre" label="Nombre">
          <Input id="rg-nombre" placeholder="Ej: Temperatura tomate" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </Campo>
        <Campo id="rg-tipo" label="Tipo de métrica">
          <Select value={tipoId} onValueChange={setTipoId}>
            <SelectTrigger id="rg-tipo">
              <SelectValue placeholder="Seleccioná un tipo" />
            </SelectTrigger>
            <SelectContent>
              {db.tiposMetrica.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.nombre} ({t.unidad})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Campo>
        <div className="grid grid-cols-2 gap-4">
          <Campo id="rg-ini" label="Valor inicial">
            <Input id="rg-ini" inputMode="decimal" placeholder="18" value={inicial} onChange={(e) => setInicial(e.target.value)} />
          </Campo>
          <Campo id="rg-fin" label="Valor final">
            <Input id="rg-fin" inputMode="decimal" placeholder="27" value={final} onChange={(e) => setFinal(e.target.value)} />
          </Campo>
        </div>
      </FormularioDialog>

      <ConfirmarDialog
        abierto={aEliminar !== null}
        onCerrar={() => setAEliminar(null)}
        onConfirmar={() => aEliminar && eliminar(aEliminar)}
        titulo="Eliminar rango"
        descripcion={
          <>
            ¿Seguro que querés eliminar el rango <strong>{aEliminar?.nombre}</strong>?
            {usosAEliminar > 0 &&
              ` Está asignado a ${usosAEliminar} ${usosAEliminar === 1 ? "sector" : "sectores"} y se va a desasignar.`}
          </>
        }
      />
    </>
  );
}
