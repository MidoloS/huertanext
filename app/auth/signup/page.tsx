"use client";

import { AppLogo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { actualizar, iniciarSesion, uid, useDb } from "@/lib/db";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

/** El registro público crea siempre un Gestor de huertas. */
export default function Signup() {
  const router = useRouter();
  const db = useDb();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repetir, setRepetir] = useState("");
  const [error, setError] = useState<string | null>(null);

  const crear = (e: FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (!nombre.trim() || !email.trim() || !password)
      return setError("Completá todos los campos.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return setError("El email no es válido.");
    if (password.length < 6)
      return setError("La contraseña debe tener al menos 6 caracteres.");
    if (password !== repetir) return setError("Las contraseñas no coinciden.");
    if (db.usuarios.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
      return setError("Ya existe una cuenta con ese email.");

    const rolGestor = db.roles.find((r) => r.clave === "GESTOR")!;
    actualizar((d) => ({
      ...d,
      usuarios: [
        ...d.usuarios,
        {
          id: uid(),
          nombre: nombre.trim(),
          email: email.trim(),
          password,
          rolId: rolGestor.id,
          creadoEn: new Date().toISOString(),
        },
      ],
    }));
    iniciarSesion(email, password);
    router.replace("/panel");
  };

  return (
    <>
      <div className="mb-8 flex justify-center">
        <AppLogo />
      </div>
      <div>
        <CardTitle className="text-zinc-950 mb-1">Crear una Cuenta</CardTitle>
        <CardDescription className="text-zinc-500">
          Gestiona tus cultivos de forma inteligente
        </CardDescription>
      </div>
      <Separator />
      <form onSubmit={crear} className="flex flex-col gap-4 text-left">
        <div>
          <Label htmlFor="nombre">Nombre</Label>
          <Input id="nombre" placeholder="Jhon Doe" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" placeholder="ejemplo@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="password">Contraseña</Label>
          <Input id="password" placeholder="••••••••••••" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="rpassword">Repetir Contraseña</Label>
          <Input id="rpassword" placeholder="••••••••••••" type="password" value={repetir} onChange={(e) => setRepetir(e.target.value)} />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full">
          Crear Cuenta
        </Button>
      </form>
      <div className="flex flex-col gap-2">
        <p className="text-zinc-500 text-sm">
          Ya tienes una cuenta?{" "}
          <Link href="/auth/signin" className="text-zinc-950 underline">
            Iniciar Sesión
          </Link>
        </p>
      </div>
    </>
  );
}
