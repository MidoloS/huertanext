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
import { ReactNode } from "react";

/** Diálogo de confirmación controlado, para acciones destructivas. */
export const ConfirmarDialog = ({
  abierto,
  onCerrar,
  onConfirmar,
  titulo,
  descripcion,
  textoConfirmar = "Eliminar",
}: {
  abierto: boolean;
  onCerrar: () => void;
  onConfirmar: () => void;
  titulo: string;
  descripcion: ReactNode;
  textoConfirmar?: string;
}) => (
  <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
    <DialogContent className="w-[calc(100%-2rem)] rounded-lg sm:max-w-[425px] bg-zinc-50">
      <DialogHeader>
        <DialogTitle>{titulo}</DialogTitle>
        <DialogDescription>{descripcion}</DialogDescription>
      </DialogHeader>
      <DialogFooter className="gap-2">
        <Button variant="outline" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            onConfirmar();
            onCerrar();
          }}
        >
          {textoConfirmar}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
