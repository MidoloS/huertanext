"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDb } from "@/lib/db";

export default function TiposMetrica() {
  const db = useDb();
  if (!db) return null;

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader className="bg-zinc-100">
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Unidad</TableHead>
            <TableHead className="hidden md:table-cell">Descripción</TableHead>
            <TableHead className="text-right">Rangos</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="bg-white">
          {db.tiposMetrica.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">
                {t.nombre}
                <p className="md:hidden text-xs font-normal text-zinc-500">{t.descripcion}</p>
              </TableCell>
              <TableCell>{t.unidad}</TableCell>
              <TableCell className="hidden md:table-cell text-zinc-600">{t.descripcion}</TableCell>
              <TableCell className="text-right">
                {db.rangos.filter((r) => r.tipoMetricaId === t.id).length}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
