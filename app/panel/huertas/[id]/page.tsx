"use client";

import { AsignarRangosDialog } from "@/components/dialogs/asignar-rangos";
import { ConfirmarDialog } from "@/components/dialogs/confirmar";
import { SectorDialog } from "@/components/dialogs/sector";
import { Medidor } from "@/components/Medidor";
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
import {
  actualizar,
  formatearFechaHora,
  formatearValor,
  MAX_SECTORES,
  useUsuarioActual,
  type DB,
  type Lectura,
  type Rango,
  type Sector,
} from "@/lib/db";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

const rangosDelSector = (db: DB, sector: Sector) =>
  sector.rangoIds
    .map((id) => db.rangos.find((r) => r.id === id))
    .filter((r): r is Rango => Boolean(r));

export default function HuertaEnVivo() {
  const { id } = useParams<{ id: string }>();
  const { db, usuario } = useUsuarioActual();
  const [sectoresVisibles, setSectoresVisibles] = useState(true);
  const [agregarAbierto, setAgregarAbierto] = useState(false);
  const [sectorRangos, setSectorRangos] = useState<Sector | null>(null);
  const [sectorAEliminar, setSectorAEliminar] = useState<Sector | null>(null);

  const huerta = db?.huertas.find((h) => h.id === id && h.usuarioId === usuario?.id);
  if (!db || !usuario) return null;

  if (!huerta)
    return (
      <div className="text-center mt-16">
        <p className="text-zinc-500 mb-4">La huerta no existe o no te pertenece.</p>
        <Button asChild variant="outline">
          <Link href="/panel/huertas">Volver a mis huertas</Link>
        </Button>
      </div>
    );

  // Las lecturas las genera PanelShell cada 5 s; acá solo se muestran.
  const ultimaActualizacion = huerta.sectores
    .map((s) => db.lecturas[s.id]?.[0]?.capturadaEn)
    .filter((f): f is string => Boolean(f))
    .sort()
    .pop();

  const tipo = (tipoId: string) => db.tiposMetrica.find((t) => t.id === tipoId);
  const lleno = huerta.sectores.length >= MAX_SECTORES;

  const eliminarSector = (sector: Sector) =>
    actualizar((d) => {
      const lecturas = { ...d.lecturas };
      delete lecturas[sector.id];
      return {
        ...d,
        lecturas,
        huertas: d.huertas.map((h) =>
          h.id === huerta.id ? { ...h, sectores: h.sectores.filter((s) => s.id !== sector.id) } : h
        ),
      };
    });

  return (
    <div className="flex flex-col gap-6">
      <Link href="/panel/huertas" className="text-sm text-zinc-500 hover:text-zinc-900 w-fit">
        ← Mis huertas
      </Link>

      {/* RF27: información básica */}
      <div className="rounded-lg border bg-white p-4 md:p-6 shadow-sm flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold mb-1 break-words">{huerta.nombre}</h2>
          <div className="flex items-center text-sm text-zinc-600 mb-3">
            <i className="fi fi-sr-marker mr-2 flex items-center"></i>
            {huerta.ubicacion}
          </div>
          <p className="text-zinc-600 max-w-3xl">{huerta.descripcion}</p>
        </div>
        <div className="flex flex-col items-start lg:items-end gap-3 lg:shrink-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-600">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
            </span>
            En vivo · actualiza cada 5 s
            {ultimaActualizacion && (
              <span className="text-zinc-400">
                (última: {new Date(ultimaActualizacion).toLocaleTimeString("es-AR")})
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            {/* RF32: mostrar/ocultar todos los sectores */}
            <Button
              variant="outline"
              onClick={() => setSectoresVisibles((v) => !v)}
              disabled={huerta.sectores.length === 0}
            >
              <i className={`fi ${sectoresVisibles ? "fi-rr-eye-crossed" : "fi-rr-eye"} mr-2 flex items-center`}></i>
              {sectoresVisibles ? "Ocultar sectores" : "Mostrar sectores"}
            </Button>
            <Button
              onClick={() => setAgregarAbierto(true)}
              disabled={lleno}
              title={lleno ? `Máximo ${MAX_SECTORES} sectores por huerta` : undefined}
            >
              <i className="fi fi-rr-plus mr-2 flex items-center"></i>
              Agregar sector ({huerta.sectores.length}/{MAX_SECTORES})
            </Button>
          </div>
        </div>
      </div>

      {huerta.sectores.length === 0 && (
        <p className="text-zinc-500 text-center py-8 border rounded-lg border-dashed">
          Esta huerta todavía no tiene sectores. Agregá uno y asignale rangos para ver lecturas en vivo.
        </p>
      )}

      {huerta.sectores.map((sector) => {
        const rangos = rangosDelSector(db, sector);
        const lecturas: Lectura[] = db.lecturas[sector.id] ?? [];
        const ultimaDe = (tipoId: string) => lecturas.find((l) => l.tipoMetricaId === tipoId);

        return (
          <section key={sector.id} className="rounded-lg border bg-white shadow-sm">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 border-b min-w-0">
              <div>
                <h3 className="font-semibold text-lg break-words">{sector.nombre}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-zinc-600">
                  {sector.cultivos.map((c) => (
                    <Badge key={c} variant="secondary" className="font-normal">
                      {c}
                    </Badge>
                  ))}
                  <span className="ml-1">
                    Centralizador: <code className="text-zinc-800">{sector.clave}</code>
                  </span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="outline" className="flex-1 md:flex-none" onClick={() => setSectorRangos(sector)}>
                  <i className="fi fi-rr-tachometer-average mr-2 flex items-center"></i>
                  Asignar rangos
                </Button>
                <Button variant="outline" className="w-10 px-0" title="Eliminar sector" onClick={() => setSectorAEliminar(sector)}>
                  <i className="fi fi-sr-trash flex items-center text-zinc-800"></i>
                </Button>
              </div>
            </header>

            {sectoresVisibles && (
              <div className="p-4 grid gap-6 xl:grid-cols-[3fr_2fr] min-w-0">
                {/* RF28 + RF29: medidores con tooltip */}
                <div>
                  <h4 className="text-sm font-medium text-zinc-500 mb-3">Lectura actual</h4>
                  {rangos.length === 0 ? (
                    <p className="text-sm text-zinc-500">
                      Sin rangos asignados. Usá “Asignar rangos” para empezar a ver lecturas.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 gap-2 sm:gap-3">
                      {rangos.map((r) => {
                        const t = tipo(r.tipoMetricaId);
                        return t ? (
                          <Medidor key={r.id} tipo={t} rango={r} valor={ultimaDe(t.id)?.valor} />
                        ) : null;
                      })}
                    </div>
                  )}
                </div>

                {/* RF30: historial */}
                <div>
                  <h4 className="text-sm font-medium text-zinc-500 mb-3">
                    Historial de lecturas ({lecturas.length})
                  </h4>
                  <div className="rounded-md border max-h-72 overflow-y-auto">
                    <Table>
                      <TableHeader className="bg-zinc-100 sticky top-0">
                        <TableRow>
                          <TableHead>Tipo de métrica</TableHead>
                          <TableHead>Valor</TableHead>
                          <TableHead>Fecha de captura</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lecturas.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={3} className="text-center text-zinc-500">
                              Sin lecturas.
                            </TableCell>
                          </TableRow>
                        )}
                        {lecturas.map((l) => {
                          const t = tipo(l.tipoMetricaId);
                          const r = rangos.find((x) => x.tipoMetricaId === l.tipoMetricaId);
                          const fuera = r && (l.valor < r.valorInicial || l.valor > r.valorFinal);
                          return (
                            <TableRow key={l.id}>
                              <TableCell>{t?.nombre}</TableCell>
                              <TableCell className={fuera ? "text-red-700 font-medium" : ""}>
                                {formatearValor(l.valor)} {t?.unidad}
                              </TableCell>
                              <TableCell className="text-zinc-500">{formatearFechaHora(l.capturadaEn)}</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            )}
          </section>
        );
      })}

      <SectorDialog abierto={agregarAbierto} onCerrar={() => setAgregarAbierto(false)} huerta={huerta} />
      <AsignarRangosDialog
        abierto={sectorRangos !== null}
        onCerrar={() => setSectorRangos(null)}
        huerta={huerta}
        sector={sectorRangos}
      />
      <ConfirmarDialog
        abierto={sectorAEliminar !== null}
        onCerrar={() => setSectorAEliminar(null)}
        onConfirmar={() => sectorAEliminar && eliminarSector(sectorAEliminar)}
        titulo="Eliminar sector"
        descripcion={
          <>
            ¿Seguro que querés eliminar <strong>{sectorAEliminar?.nombre}</strong>? Se pierde
            también su historial de lecturas.
          </>
        }
      />
    </div>
  );
}
