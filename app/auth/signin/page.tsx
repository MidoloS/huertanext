"use client";

import { AppLogo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { iniciarSesion, restablecerDemo, useUsuarioActual } from "@/lib/db";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

export default function Login() {
  const router = useRouter();
  const { usuario } = useUsuarioActual();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  // Si ya hay sesión en esta pestaña, va directo al panel.
  useEffect(() => {
    if (usuario) router.replace("/panel");
  }, [usuario, router]);

  const entrar = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Completá email y contraseña.");
      return;
    }
    if (!iniciarSesion(email, password)) {
      setError("Email o contraseña incorrectos.");
      return;
    }
    router.replace("/panel");
  };

  return (
    <>
      <div className="mb-8 flex justify-center">
        <AppLogo />
      </div>
      <div>
        <CardTitle className="text-zinc-950 mb-1">Bienvenido de Vuelta</CardTitle>
        <CardDescription className="text-zinc-500">
          Gestiona tus cultivos de forma inteligente
        </CardDescription>
      </div>
      <Separator />
      <form onSubmit={entrar} className="flex flex-col gap-4 text-left">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            placeholder="ejemplo@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            placeholder="••••••••••••"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full">
          Acceder
        </Button>
      </form>

      <p className="text-zinc-500 text-sm">
        No tienes una cuenta?{" "}
        <Link href="/auth/signup" className="text-zinc-950 underline">
          Crear una cuenta
        </Link>
      </p>
      <button
        type="button"
        className="text-xs text-zinc-400 hover:text-zinc-700 underline"
        onClick={() => {
          restablecerDemo();
          setAviso("Datos de la demo restablecidos.");
        }}
      >
        Restablecer datos de la demo
      </button>
      {aviso && <p className="text-xs text-emerald-700">{aviso}</p>}
    </>
  );
}
