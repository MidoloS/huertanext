"use client";

/**
 * "Base de datos" de la demo: vive en localStorage del navegador.
 *
 * - Los datos (usuarios, roles, rangos, huertas, lecturas...) se guardan en
 *   localStorage y se comparten entre pestañas.
 * - La sesión se guarda en sessionStorage: es por pestaña, así se puede tener
 *   el admin en una pestaña y el gestor en otra durante la presentación.
 *
 * No hay backend: todas las validaciones (login, permisos por rol, reglas de
 * negocio) se hacen en el front.
 */

import { useSyncExternalStore } from "react";

export type ClaveRol = "ADMIN" | "GESTOR";

export type Rol = { id: string; clave: ClaveRol; nombre: string };

export type Usuario = {
  id: string;
  nombre: string;
  email: string;
  password: string;
  rolId: string;
  creadoEn: string;
};

export type TipoMetrica = {
  id: string;
  nombre: string;
  unidad: string;
  descripcion: string;
};

export type Rango = {
  id: string;
  nombre: string;
  valorInicial: number;
  valorFinal: number;
  tipoMetricaId: string;
  usuarioId: string;
  creadoEn: string;
};

export type Sector = {
  id: string;
  nombre: string;
  cultivos: string[];
  clave: string;
  rangoIds: string[];
};

export type Huerta = {
  id: string;
  nombre: string;
  descripcion: string;
  ubicacion: string;
  usuarioId: string;
  creadoEn: string;
  sectores: Sector[];
};

export type Lectura = {
  id: string;
  tipoMetricaId: string;
  valor: number;
  capturadaEn: string;
};

export type DB = {
  version: 1;
  roles: Rol[];
  usuarios: Usuario[];
  tiposMetrica: TipoMetrica[];
  rangos: Rango[];
  huertas: Huerta[];
  /** Lecturas simuladas, agrupadas por id de sector. */
  lecturas: Record<string, Lectura[]>;
};

export const MAX_SECTORES = 3;
export const MAX_LECTURAS_POR_SECTOR = 500;

const DB_KEY = "huerta-demo:db";
const SESION_KEY = "huerta-demo:sesion";

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const haceDias = (dias: number) =>
  new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString();

// ---------------------------------------------------------------------------
// Datos iniciales
// ---------------------------------------------------------------------------

const seed = (): DB => {
  const roles: Rol[] = [
    { id: "rol-admin", clave: "ADMIN", nombre: "Administrador" },
    { id: "rol-gestor", clave: "GESTOR", nombre: "Gestor de huertas" },
  ];

  const usuarios: Usuario[] = [
    { id: "u-admin", nombre: "Sebastian Midolo", email: "admin@huerta.com", password: "admin123", rolId: "rol-admin", creadoEn: haceDias(40) },
    { id: "u-gestor", nombre: "Carla Fernández", email: "gestor@huerta.com", password: "gestor123", rolId: "rol-gestor", creadoEn: haceDias(35) },
    { id: "u-3", nombre: "Martín Quiroga", email: "m.quiroga@huerta.com", password: "demo123", rolId: "rol-gestor", creadoEn: haceDias(20) },
    { id: "u-4", nombre: "Lucía Robles", email: "l.robles@huerta.com", password: "demo123", rolId: "rol-gestor", creadoEn: haceDias(12) },
    { id: "u-5", nombre: "Julieta Sosa", email: "j.sosa@huerta.com", password: "demo123", rolId: "rol-admin", creadoEn: haceDias(8) },
    { id: "u-6", nombre: "Diego Paz", email: "d.paz@huerta.com", password: "demo123", rolId: "rol-gestor", creadoEn: haceDias(3) },
  ];

  const tiposMetrica: TipoMetrica[] = [
    { id: "tm-temp", nombre: "Temperatura ambiente", unidad: "°C", descripcion: "Temperatura del aire en el sector." },
    { id: "tm-hum-amb", nombre: "Humedad ambiente", unidad: "%", descripcion: "Humedad relativa del aire." },
    { id: "tm-hum-suelo", nombre: "Humedad del suelo", unidad: "%", descripcion: "Contenido volumétrico de agua en el sustrato." },
    { id: "tm-luz", nombre: "Luminosidad", unidad: "lux", descripcion: "Intensidad de luz recibida por el cultivo." },
    { id: "tm-ph", nombre: "pH del suelo", unidad: "pH", descripcion: "Acidez o alcalinidad del sustrato." },
  ];

  const r = (id: string, nombre: string, valorInicial: number, valorFinal: number, tipoMetricaId: string, dias: number): Rango => ({
    id, nombre, valorInicial, valorFinal, tipoMetricaId, usuarioId: "u-gestor", creadoEn: haceDias(dias),
  });
  const rangos: Rango[] = [
    r("rg-1", "Temperatura tomate", 18, 27, "tm-temp", 30),
    r("rg-2", "Temperatura hojas verdes", 10, 20, "tm-temp", 29),
    r("rg-3", "Humedad ambiente general", 50, 80, "tm-hum-amb", 28),
    r("rg-4", "Suelo hortalizas", 40, 70, "tm-hum-suelo", 25),
    r("rg-5", "Suelo aromáticas", 25, 45, "tm-hum-suelo", 22),
    r("rg-6", "Luz pleno sol", 20000, 60000, "tm-luz", 15),
    r("rg-7", "pH neutro", 6, 7.5, "tm-ph", 10),
  ];

  const h = (id: string, nombre: string, ubicacion: string, descripcion: string, dias: number, sectores: Sector[] = [], usuarioId = "u-gestor"): Huerta => ({
    id, nombre, ubicacion, descripcion, usuarioId, creadoEn: haceDias(dias), sectores,
  });
  const huertas: Huerta[] = [
    h("h-1", "Huerta Escuela Lanús", "Lanús", "Huerta comunitaria de la escuela técnica. Se cultivan tomates y aromáticas con riego por goteo automatizado.", 30, [
      { id: "s-1", nombre: "Sector A — Tomates", cultivos: ["Tomate", "Albahaca"], clave: "CTR-LAN-001", rangoIds: ["rg-1", "rg-3", "rg-4", "rg-7"] },
      { id: "s-2", nombre: "Sector B — Aromáticas", cultivos: ["Romero", "Orégano", "Tomillo"], clave: "CTR-LAN-002", rangoIds: ["rg-2", "rg-5", "rg-6"] },
    ]),
    h("h-2", "Terraza Banfield", "Banfield", "Huerta en terraza con cajones elevados. Producción de hojas verdes para consumo familiar.", 21, [
      { id: "s-3", nombre: "Cajones de hojas", cultivos: ["Lechuga", "Rúcula", "Espinaca"], clave: "CTR-BAN-001", rangoIds: ["rg-2", "rg-3"] },
    ]),
    h("h-3", "Quinta Lomas", "Lomas de Zamora", "Quinta familiar con frutales y huerta de estación.", 18),
    h("h-4", "Patio Remedios", "Remedios de Escalada", "Huerta pequeña de patio, en etapa de prueba de sensores.", 14),
    h("h-5", "Invernadero Temperley", "Temperley", "Invernadero de policarbonato para plantines de temporada.", 9),
    h("h-6", "Huerta del Club", "Lanús Oeste", "Espacio cedido por el club del barrio para talleres de huerta.", 5),
    h("h-7", "Balcón Centro", "Lanús Centro", "Macetas en balcón con aromáticas y frutillas.", 2),
    h("h-8", "Huerta de Martín", "Avellaneda", "Huerta de otro gestor: no debería verse con la cuenta de Carla.", 6, [], "u-3"),
  ];

  return { version: 1, roles, usuarios, tiposMetrica, rangos, huertas, lecturas: {} };
};

// ---------------------------------------------------------------------------
// Store con suscripción (useSyncExternalStore)
// ---------------------------------------------------------------------------

let cache: DB | null = null;
const listeners = new Set<() => void>();
const notificar = () => listeners.forEach((l) => l());

const persistir = (db: DB) => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* almacenamiento lleno o bloqueado: la demo sigue en memoria */
  }
};

const leerDb = (): DB => {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DB;
      if (parsed?.version === 1) {
        cache = parsed;
        return cache;
      }
    }
  } catch {
    /* datos corruptos: se vuelve a sembrar */
  }
  cache = seed();
  persistir(cache);
  return cache;
};

const leerSesion = (): string | null => {
  try {
    return sessionStorage.getItem(SESION_KEY);
  } catch {
    return null;
  }
};

const suscribir = (listener: () => void) => {
  listeners.add(listener);
  // Cambios hechos desde otra pestaña.
  const onStorage = (e: StorageEvent) => {
    if (e.key === DB_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

/** Devuelve la base, o null mientras se hidrata en el cliente. */
export const useDb = () => useSyncExternalStore(suscribir, leerDb, () => null);

/** Id del usuario logueado; undefined mientras se hidrata. */
export const useSesion = () =>
  useSyncExternalStore<string | null | undefined>(
    suscribir,
    leerSesion,
    () => undefined
  );

export const actualizar = (fn: (db: DB) => DB) => {
  cache = fn(leerDb());
  persistir(cache);
  notificar();
};

export const restablecerDemo = () => {
  cache = seed();
  persistir(cache);
  cerrarSesion();
};

// ---------------------------------------------------------------------------
// Sesión
// ---------------------------------------------------------------------------

export const iniciarSesion = (email: string, password: string) => {
  const usuario = leerDb().usuarios.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!usuario || usuario.password !== password) return null;
  try {
    sessionStorage.setItem(SESION_KEY, usuario.id);
  } catch {
    /* ignorado */
  }
  notificar();
  return usuario;
};

export const cerrarSesion = () => {
  try {
    sessionStorage.removeItem(SESION_KEY);
  } catch {
    /* ignorado */
  }
  notificar();
};

/** Usuario logueado + su rol. `cargando` es true hasta que el cliente hidrata. */
export const useUsuarioActual = () => {
  const db = useDb();
  const sesion = useSesion();
  const cargando = db === null || sesion === undefined;
  const usuario = db && sesion ? db.usuarios.find((u) => u.id === sesion) : undefined;
  const rol = usuario ? db?.roles.find((r) => r.id === usuario.rolId) : undefined;
  return { db, usuario, rol, cargando };
};

// ---------------------------------------------------------------------------
// Helpers de presentación
// ---------------------------------------------------------------------------

export const formatearFecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export const formatearFechaHora = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

export const formatearValor = (valor: number) =>
  valor.toLocaleString("es-AR", { maximumFractionDigits: 2 });
