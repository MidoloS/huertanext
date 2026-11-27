"use client";

import { Widget } from "@/components/widgets";
import { useUsuarioActual } from "@/lib/db";

const icono = (clase: string) => (
  <i className={`${clase} text-2xl text-zinc-800`}></i>
);

export default function Panel() {
  const { db, usuario, rol } = useUsuarioActual();
  if (!db || !usuario || !rol) return null;

  if (rol.clave === "ADMIN") {
    const porRol = (clave: string) =>
      db.usuarios.filter(
        (u) => db.roles.find((r) => r.id === u.rolId)?.clave === clave
      ).length;
    return (
      <>
        <p className="text-zinc-500 mb-4">Hola {usuario.nombre}, este es el resumen del sistema.</p>
        <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
          <Widget title="Usuarios" value={db.usuarios.length} detalle="registrados en el sistema" icon={icono("fi fi-rr-users")} />
          <Widget title="Administradores" value={porRol("ADMIN")} icon={icono("fi fi-rr-shield-check")} />
          <Widget title="Gestores de huertas" value={porRol("GESTOR")} icon={icono("fi fi-rr-bag-seedling")} />
          <Widget title="Tipos de métrica" value={db.tiposMetrica.length} icon={icono("fi fi-rr-tachometer-average")} />
        </div>
      </>
    );
  }

  const huertas = db.huertas.filter((h) => h.usuarioId === usuario.id);
  const sectores = huertas.flatMap((h) => h.sectores);
  const rangos = db.rangos.filter((r) => r.usuarioId === usuario.id);
  const lecturas = sectores.reduce((t, s) => t + (db.lecturas[s.id]?.length ?? 0), 0);

  return (
    <>
      <p className="text-zinc-500 mb-4">Hola {usuario.nombre}, este es el resumen de tus huertas.</p>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Widget title="Huertas" value={huertas.length} icon={icono("fi fi-rr-bag-seedling")} />
        <Widget title="Sectores monitoreados" value={sectores.length} icon={icono("fi fi-rr-grid")} />
        <Widget title="Rangos de métrica" value={rangos.length} icon={icono("fi fi-rr-tachometer-average")} />
        <Widget title="Lecturas registradas" value={lecturas} icon={icono("fi fi-rr-humidity")} />
      </div>
    </>
  );
}
