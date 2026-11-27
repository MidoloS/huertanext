"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { actualizar, uid, useDb, type Usuario } from "@/lib/db";
import { useEffect, useState } from "react";
import { Campo, FormularioDialog } from "./formulario";

/** Alta (usuario = null) o edición de un usuario, incluida la asignación de rol. */
export const UsuarioDialog = ({
  abierto,
  onCerrar,
  usuario,
}: {
  abierto: boolean;
  onCerrar: () => void;
  usuario: Usuario | null;
}) => {
  const db = useDb();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rolId, setRolId] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    setNombre(usuario?.nombre ?? "");
    setEmail(usuario?.email ?? "");
    setPassword("");
    setRolId(usuario?.rolId ?? "");
    setError(null);
  }, [abierto, usuario]);

  const guardar = () => {
    if (!db) return;
    if (!nombre.trim() || !email.trim() || !rolId)
      return setError("Nombre, email y rol son obligatorios.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return setError("El email no es válido.");
    if (!usuario && password.length < 6)
      return setError("La contraseña debe tener al menos 6 caracteres.");
    if (usuario && password && password.length < 6)
      return setError("La contraseña nueva debe tener al menos 6 caracteres.");
    const repetido = db.usuarios.some(
      (u) => u.id !== usuario?.id && u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (repetido) return setError("Ya existe un usuario con ese email.");

    actualizar((d) => ({
      ...d,
      usuarios: usuario
        ? d.usuarios.map((u) =>
            u.id === usuario.id
              ? { ...u, nombre: nombre.trim(), email: email.trim(), rolId, password: password || u.password }
              : u
          )
        : [
            ...d.usuarios,
            {
              id: uid(),
              nombre: nombre.trim(),
              email: email.trim(),
              password,
              rolId,
              creadoEn: new Date().toISOString(),
            },
          ],
    }));
    onCerrar();
  };

  return (
    <FormularioDialog
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={usuario ? "Editar usuario" : "Agregar usuario"}
      descripcion={usuario ? "Modificá los datos o el rol del usuario." : "Creá un nuevo usuario y asignale un rol."}
      textoGuardar={usuario ? "Guardar cambios" : "Agregar"}
      error={error}
      onGuardar={guardar}
    >
      <Campo id="u-nombre" label="Nombre">
        <Input id="u-nombre" placeholder="Jhon Doe" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </Campo>
      <Campo id="u-email" label="Email">
        <Input id="u-email" placeholder="ejemplo@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Campo>
      <Campo
        id="u-pass"
        label="Contraseña"
        ayuda={usuario ? "Dejala vacía para mantener la actual." : "Mínimo 6 caracteres."}
      >
        <Input id="u-pass" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Campo>
      <Campo id="u-rol" label="Rol">
        <Select value={rolId} onValueChange={setRolId}>
          <SelectTrigger id="u-rol">
            <SelectValue placeholder="Seleccioná un rol" />
          </SelectTrigger>
          <SelectContent>
            {db?.roles.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Campo>
    </FormularioDialog>
  );
};
