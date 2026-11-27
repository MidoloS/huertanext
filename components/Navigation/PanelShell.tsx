"use client";

import { Button } from "@/components/ui/button";
import { useUsuarioActual } from "@/lib/db";
import { puedeVer } from "@/lib/permisos";
import { capturarLecturas, INTERVALO_MS } from "@/lib/simulacion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { Header } from "./Header";
import { MenuMovil, SideNav } from "./Sidenav";

/**
 * Guard del panel (validación de sesión y rol hecha en el front):
 * - sin sesión → redirige a /auth/signin
 * - con sesión pero sin permiso para la ruta → muestra "Acceso denegado"
 */
export const PanelShell = ({ children }: { children: ReactNode }) => {
  const { usuario, rol, cargando } = useUsuarioActual();
  const pathname = usePathname();
  const router = useRouter();

  const sinSesion = !cargando && (!usuario || !rol);

  useEffect(() => {
    if (sinSesion) router.replace("/auth/signin");
  }, [sinSesion, router]);

  // Simulación IoT: mientras un gestor esté en el panel, sus centralizadores
  // "envían" lecturas cada 5 s (en cualquier pantalla, no solo en la huerta).
  const gestorId = rol?.clave === "GESTOR" ? usuario?.id : undefined;
  useEffect(() => {
    if (!gestorId) return;
    capturarLecturas(gestorId);
    const timer = setInterval(() => capturarLecturas(gestorId), INTERVALO_MS);
    return () => clearInterval(timer);
  }, [gestorId]);

  if (cargando || !usuario || !rol)
    return (
      <div className="h-screen w-full flex items-center justify-center text-zinc-500">
        Cargando…
      </div>
    );

  const permitido = puedeVer(rol.clave, pathname);

  return (
    <div className="flex w-full">
      <SideNav usuario={usuario} rol={rol} />
      <div className="flex flex-col flex-1 min-w-0 h-screen overflow-y-auto">
        <Header menu={<MenuMovil usuario={usuario} rol={rol} />} />
        <main className="p-4 md:p-6">
          {permitido ? (
            children
          ) : (
            <div className="max-w-md mx-auto mt-8 md:mt-16 text-center border rounded-lg bg-white p-6 md:p-8 shadow-sm">
              <i className="fi fi-rr-lock text-4xl text-zinc-400 flex justify-center mb-4"></i>
              <h2 className="text-xl font-semibold mb-2">Acceso denegado</h2>
              <p className="text-zinc-500 mb-6">
                Tu rol <strong>{rol.nombre}</strong> no tiene permiso para ver{" "}
                <code className="text-zinc-700">{pathname}</code>.
              </p>
              <Button asChild>
                <Link href="/panel">Volver al panel</Link>
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
