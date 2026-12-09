"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { saveSmtpAction, testSmtpAction, type ActionState } from "@/app/admin/actions";

const field = "mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5";
const label = "block text-xs font-semibold text-ink/65 dark:text-white/55";

function Aviso({ state }: { state: ActionState }) {
  if (state.ok) return <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-900/20 dark:text-emerald-200"><CheckCircle2 className="h-4 w-4 shrink-0" /> {state.message === "saved" ? "Guardado." : state.message}</p>;
  if (state.error) return <p className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-900/20 dark:text-red-200"><AlertCircle className="h-4 w-4 shrink-0" /> {state.message ?? "Revisa los datos."}</p>;
  return null;
}

export function SmtpForm({ host, port, user, fromName, hasPassword }: { host: string; port: number; user: string; fromName: string; hasPassword: boolean }) {
  const [saved, save, saving] = useActionState(saveSmtpAction, {} as ActionState);
  const [tested, test, testing] = useActionState(testSmtpAction, {} as ActionState);
  return (
    <div className="space-y-5">
      <form action={save} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Aviso state={saved} /></div>
        <label className={label}>Servidor
          <input name="host" required defaultValue={host} className={field} />
        </label>
        <label className={label}>Puerto
          <input name="port" type="number" required defaultValue={port} className={field} />
        </label>
        <label className={label}>Correo que envía
          <input name="user" type="email" required defaultValue={user} className={field} />
        </label>
        <label className={label}>Nombre que ve el cliente
          <input name="fromName" required defaultValue={fromName} className={field} />
        </label>
        <label className={`${label} sm:col-span-2`}>Contraseña de aplicación
          <input name="password" type="password" autoComplete="new-password" placeholder={hasPassword ? "Guardada. Escribe otra solo para cambiarla." : "16 letras que da Google"} className={field} />
          <span className="mt-1 block font-normal text-ink/50 dark:text-white/45">En Gmail: Cuenta de Google → Seguridad → Verificación en dos pasos → Contraseñas de aplicación. No es la contraseña normal del correo.</span>
        </label>
        {hasPassword && (
          <label className="flex items-center gap-2 text-xs text-ink/65 sm:col-span-2 dark:text-white/55">
            <input type="checkbox" name="clear" value="1" className="h-4 w-4" /> Borrar la contraseña guardada
          </label>
        )}
        <div className="sm:col-span-2">
          <button type="submit" disabled={saving} className="inline-flex h-10 items-center rounded-xl bg-copper-solid px-4 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Guardando…" : "Guardar"}</button>
        </div>
      </form>

      <form action={test} className="flex flex-col gap-3 border-t border-ink/8 pt-4 sm:flex-row sm:items-end dark:border-white/10">
        <label className={`${label} flex-1`}>Enviar una prueba a
          <input name="to" type="email" placeholder={user || "tu correo"} className={field} />
        </label>
        <button type="submit" disabled={testing} className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink/15 px-4 text-sm font-semibold disabled:opacity-60 dark:border-white/15"><Send className="h-4 w-4" /> {testing ? "Enviando…" : "Probar envío"}</button>
      </form>
      <Aviso state={tested} />
    </div>
  );
}
