"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export const usePaginacion = <T,>(items: T[], porPagina: number) => {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(items.length / porPagina));

  // Si se borran elementos y la página actual queda vacía, retrocede.
  useEffect(() => {
    if (pagina > totalPaginas) setPagina(totalPaginas);
  }, [pagina, totalPaginas]);

  const actual = Math.min(pagina, totalPaginas);
  const visibles = items.slice((actual - 1) * porPagina, actual * porPagina);
  return { pagina: actual, totalPaginas, visibles, setPagina, total: items.length };
};

export const Paginacion = ({
  pagina,
  totalPaginas,
  total,
  setPagina,
}: {
  pagina: number;
  totalPaginas: number;
  total: number;
  setPagina: (p: number) => void;
}) => (
  <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 mt-4 text-sm text-zinc-500">
    <span>
      {total} {total === 1 ? "resultado" : "resultados"} · Página {pagina} de{" "}
      {totalPaginas}
    </span>
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="sm"
        disabled={pagina <= 1}
        onClick={() => setPagina(pagina - 1)}
      >
        Anterior
      </Button>
      {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
        <Button
          key={n}
          variant={n === pagina ? "default" : "outline"}
          size="sm"
          className="w-9 hidden sm:inline-flex"
          onClick={() => setPagina(n)}
        >
          {n}
        </Button>
      ))}
      <Button
        variant="outline"
        size="sm"
        disabled={pagina >= totalPaginas}
        onClick={() => setPagina(pagina + 1)}
      >
        Siguiente
      </Button>
    </div>
  </div>
);
