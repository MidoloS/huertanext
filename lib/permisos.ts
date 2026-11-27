import type { ClaveRol } from "./db";

/**
 * Qué rol puede entrar a cada sección del panel. `/panel` (inicio) es para
 * todos los usuarios logueados. Cualquier ruta que no esté listada se niega.
 */
export const RUTAS_POR_ROL: { prefijo: string; roles: ClaveRol[] }[] = [
  { prefijo: "/panel/usuarios", roles: ["ADMIN"] },
  { prefijo: "/panel/roles", roles: ["ADMIN"] },
  { prefijo: "/panel/metricas", roles: ["ADMIN"] },
  { prefijo: "/panel/rangos", roles: ["GESTOR"] },
  { prefijo: "/panel/huertas", roles: ["GESTOR"] },
];

export const puedeVer = (rol: ClaveRol, pathname: string) => {
  if (pathname === "/panel") return true;
  const regla = RUTAS_POR_ROL.find(
    (r) => pathname === r.prefijo || pathname.startsWith(r.prefijo + "/")
  );
  return regla ? regla.roles.includes(rol) : false;
};
