"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { FormEvent, ReactNode } from "react";

/** Estructura común de los diálogos de alta/edición. */
export const FormularioDialog = ({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  error,
  textoGuardar = "Guardar",
  onGuardar,
  children,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  descripcion?: string;
  error?: string | null;
  textoGuardar?: string;
  onGuardar: () => void;
  children: ReactNode;
}) => {
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    onGuardar();
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-lg max-h-[90vh] overflow-y-auto sm:max-w-[460px] bg-zinc-50">
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{titulo}</DialogTitle>
            {descripcion && (
              <DialogDescription>{descripcion}</DialogDescription>
            )}
          </DialogHeader>
          <div className="flex flex-col gap-4">{children}</div>
          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onCerrar}>
              Cancelar
            </Button>
            <Button type="submit">{textoGuardar}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export const Campo = ({
  id,
  label,
  ayuda,
  children,
}: {
  id: string;
  label: string;
  ayuda?: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {ayuda && <p className="text-xs text-zinc-500">{ayuda}</p>}
  </div>
);
