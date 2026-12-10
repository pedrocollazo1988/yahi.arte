"use client";

import { useEffect } from "react";
import { useCustomer } from "@/components/customer-provider";
import type { AuthMode } from "@/components/login-password";

// Abre la ventana de acceso nada más cargar /entrar y ofrece un botón para volver a abrirla.
export function AuthLauncher({ mode = "login", email = "", next, label, autoOpen = true }: { mode?: AuthMode; email?: string; next: string; label: string; autoOpen?: boolean }) {
  const { openAuth, authModal } = useCustomer();

  useEffect(() => {
    if (autoOpen) openAuth({ mode, email, next });
    // Solo al montar: si el cliente la cierra no se vuelve a abrir sola.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <button
      type="button"
      onClick={() => openAuth({ mode, email, next })}
      aria-haspopup="dialog"
      aria-expanded={authModal.open}
      className="inline-flex min-h-11 w-full items-center justify-center rounded-btn bg-primary px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-primary-dark dark:bg-ivory dark:text-primary-dark"
    >
      {label}
    </button>
  );
}
