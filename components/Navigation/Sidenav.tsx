"use client";

import Link from "next/link";
import { AppLogo } from "../Logo";
import { usePathname, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cerrarSesion, type ClaveRol, type Rol, type Usuario } from "@/lib/db";
import { useState } from "react";

// `roles` define quién ve cada ítem (la misma regla se valida en PanelShell).
// `proximamente: true` marca ítems sin pantalla: se ven pero no navegan.
export const ITEMS: {
  iconClass: { active: string; inactive: string };
  text: string;
  pathname: string;
  roles: ClaveRol[];
  proximamente: boolean;
}[] = [
  {
    iconClass: { active: "fi fi-sr-apps", inactive: "fi fi-rr-apps" },
    text: "Panel",
    pathname: "/panel",
    roles: ["ADMIN", "GESTOR"],
    proximamente: false,
  },
  {
    iconClass: { active: "fi fi-sr-users", inactive: "fi fi-rr-users" },
    text: "Usuarios",
    pathname: "/panel/usuarios",
    roles: ["ADMIN"],
    proximamente: false,
  },
  {
    iconClass: { active: "fi fi-sr-shield-check", inactive: "fi fi-rr-shield-check" },
    text: "Roles",
    pathname: "/panel/roles",
    roles: ["ADMIN"],
    proximamente: false,
  },
  {
    iconClass: { active: "fi fi-sr-tachometer-average", inactive: "fi fi-rr-tachometer-average" },
    text: "Tipos de métrica",
    pathname: "/panel/metricas",
    roles: ["ADMIN"],
    proximamente: false,
  },
  {
    iconClass: { active: "fi fi-sr-bag-seedling", inactive: "fi fi-rr-bag-seedling" },
    text: "Mis Huertas",
    pathname: "/panel/huertas",
    roles: ["GESTOR"],
    proximamente: false,
  },
  {
    iconClass: { active: "fi fi-sr-tachometer-average", inactive: "fi fi-rr-tachometer-average" },
    text: "Rangos de métrica",
    pathname: "/panel/rangos",
    roles: ["GESTOR"],
    proximamente: false,
  },
  {
    iconClass: { active: "fi fi-sr-share-square", inactive: "fi fi-rr-share-square" },
    text: "Huertas Compartidas",
    pathname: "/panel/huertas-compartidas",
    roles: ["GESTOR"],
    proximamente: true,
  },
];

/** Contenido del menú, compartido entre la barra lateral (desktop) y el cajón (mobile). */
const NavContenido = ({
  usuario,
  rol,
  onNavegar,
}: {
  usuario: Usuario;
  rol: Rol;
  onNavegar?: () => void;
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const estaActivo = (path: string) =>
    path === "/panel" ? pathname === path : pathname.startsWith(path);

  const salir = () => {
    onNavegar?.();
    cerrarSesion();
    router.replace("/auth/signin");
  };

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="p-6 overflow-y-auto">
        <div className="flex items-center gap-4 mb-6 min-w-0">
          <div className="shrink-0">
            <AppLogo />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold truncate">{usuario.nombre}</h3>
            <p className="text-zinc-500 text-sm truncate">{usuario.email}</p>
            <Badge variant="outline" className="mt-1 font-normal">
              {rol.nombre}
            </Badge>
          </div>
        </div>
        <nav className="flex flex-col gap-2">
          {ITEMS.filter((item) => item.roles.includes(rol.clave)).map((item) => {
            const activo = estaActivo(item.pathname);
            const icon = (
              <i
                className={`${item.iconClass[activo ? "active" : "inactive"]} mr-2 flex items-center text-xl`}
              />
            );

            if (item.proximamente)
              return (
                <div
                  key={item.pathname}
                  aria-disabled="true"
                  className="items-center flex flex-wrap gap-y-1 pl-6 px-4 py-3 rounded-lg font-medium text-zinc-400 cursor-default select-none"
                >
                  {icon}
                  {item.text}
                  <Badge variant="secondary" className="ml-auto font-normal text-zinc-500">
                    Próximamente
                  </Badge>
                </div>
              );

            return (
              <Link
                key={item.pathname}
                onClick={onNavegar}
                className={`items-center flex pl-6 px-4 py-3 rounded-lg font-medium duration-300 ${
                  activo ? "bg-emerald-700 text-emerald-50" : "hover:bg-zinc-100"
                }`}
                href={item.pathname}
              >
                {icon}
                {item.text}
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        onClick={salir}
        className="p-6 text-center border-t flex items-center justify-center gap-2 hover:bg-zinc-100 duration-300"
      >
        <i className="fi fi-rr-sign-out-alt flex items-center text-lg"></i>
        Cerrar Sesión
      </button>
    </div>
  );
};

/** Barra lateral fija: solo desde md. */
export const SideNav = ({ usuario, rol }: { usuario: Usuario; rol: Rol }) => (
  <aside className="hidden md:flex border-r flex-col h-screen md:w-72 lg:w-80 shrink-0">
    <NavContenido usuario={usuario} rol={rol} />
  </aside>
);

/** Botón hamburguesa + cajón lateral: solo en pantallas chicas. */
export const MenuMovil = ({ usuario, rol }: { usuario: Usuario; rol: Rol }) => {
  const [abierto, setAbierto] = useState(false);
  return (
    <Sheet open={abierto} onOpenChange={setAbierto}>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-10 w-10 p-0 md:hidden" aria-label="Abrir menú">
          <i className="fi fi-rr-menu-burger text-lg flex items-center"></i>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-[85vw] max-w-xs bg-white">
        <SheetTitle className="sr-only">Menú</SheetTitle>
        <NavContenido usuario={usuario} rol={rol} onNavegar={() => setAbierto(false)} />
      </SheetContent>
    </Sheet>
  );
};
