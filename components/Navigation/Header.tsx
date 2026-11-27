"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const TITULOS: [string, string][] = [
  ["/panel/usuarios", "Usuarios"],
  ["/panel/roles", "Roles"],
  ["/panel/metricas", "Tipos de métrica"],
  ["/panel/rangos", "Rangos de métrica"],
  ["/panel/huertas/", "Huerta en vivo"],
  ["/panel/huertas", "Mis Huertas"],
];

export const Header = ({ menu }: { menu?: ReactNode }) => {
  const pathname = usePathname();
  const title =
    TITULOS.find(([prefijo]) => pathname.startsWith(prefijo))?.[1] ?? "Panel";

  return (
    <div className="border-b px-4 py-4 md:p-6 flex items-center gap-3">
      {menu}
      <h1 className="font-bold text-xl md:text-2xl truncate">{title}</h1>
    </div>
  );
};
