"use client";

import { useActionState } from "react";
import { MapPin, Save, Trash2, UserRound } from "lucide-react";
import { deleteAddressAction, saveAddressAction, updateProfileAction, type ProfileState } from "@/app/[locale]/cuenta/actions";
import type { Locale } from "@/lib/i18n";

type Address = { id: string; label: string; address: string; reference: string | null; isDefault: boolean };

const copy = {
  es: {
    profile: "Mis datos",
    profileText: "Actualiza tu nombre y teléfono para agilizar tus pedidos.",
    name: "Nombre completo",
    phone: "Teléfono",
    email: "Correo",
    save: "Guardar datos",
    saving: "Guardando…",
    saved: "Datos guardados.",
    invalidName: "Escribe un nombre de al menos 2 caracteres.",
    invalidPhone: "Escribe un teléfono válido (8 a 15 dígitos, por ejemplo +53 5 1234567) o déjalo vacío.",
    addresses: "Mis direcciones",
    addressesText: "Guarda direcciones para usarlas en tus próximos pedidos.",
    label: "Etiqueta",
    address: "Dirección",
    reference: "Referencia",
    default: "Predeterminada",
    add: "Guardar dirección",
    empty: "Todavía no tienes direcciones guardadas.",
    remove: "Eliminar dirección"
  },
  en: {
    profile: "My details",
    profileText: "Update your name and phone to speed up future orders.",
    name: "Full name",
    phone: "Phone",
    email: "Email",
    save: "Save details",
    saving: "Saving…",
    saved: "Details saved.",
    invalidName: "Enter a name with at least 2 characters.",
    invalidPhone: "Enter a valid phone or leave it empty.",
    addresses: "My addresses",
    addressesText: "Save addresses to reuse them on your next orders.",
    label: "Label",
    address: "Address",
    reference: "Reference",
    default: "Default",
    add: "Save address",
    empty: "You have no saved addresses yet.",
    remove: "Delete address"
  }
} as const;

const inputClass = "w-full rounded-btn border border-ink/15 bg-transparent px-3 py-2.5 text-sm text-ink outline-none transition focus:border-copper dark:border-ivory/10 dark:text-ivory";

export function ProfilePanel({ locale, name, phone, email }: { locale: Locale; name: string | null; phone: string | null; email: string }) {
  const t = copy[locale];
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfileAction, { status: "idle" });

  return (
    <form action={action} className="space-y-4 rounded-card border border-line bg-paper p-4 sm:p-5 dark:border-ivory/10 dark:bg-night-raised">
      <input type="hidden" name="locale" value={locale} />
      <div className="flex items-center gap-2">
        <UserRound className="h-5 w-5 text-mauve-deep dark:text-champagne" aria-hidden />
        <div>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{t.profile}</h2>
          <p className="text-xs text-muted dark:text-ivory/50">{t.profileText}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm"><span className="text-ink/75 dark:text-ivory/65">{t.name}</span><input name="name" defaultValue={name ?? ""} required minLength={2} maxLength={80} autoComplete="name" className={inputClass} /></label>
        <label className="space-y-1 text-sm"><span className="text-ink/75 dark:text-ivory/65">{t.phone}</span><input name="phone" defaultValue={phone ?? ""} inputMode="tel" autoComplete="tel" className={inputClass} /></label>
        <label className="space-y-1 text-sm sm:col-span-2"><span className="text-ink/75 dark:text-ivory/65">{t.email}</span><input value={email} readOnly className={`${inputClass} bg-ink/[0.03] text-muted dark:bg-paper/[0.02]`} /></label>
      </div>
      {state.status === "error" && <p role="alert" className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error dark:text-error-soft">{state.message === "invalid-name" ? t.invalidName : state.message === "invalid-phone" ? t.invalidPhone : t.invalidName}</p>}
      {state.status === "ok" && <p className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success dark:text-success-soft">{t.saved}</p>}
      <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-ivory disabled:opacity-60"><Save className="h-4 w-4" /> {pending ? t.saving : t.save}</button>
    </form>
  );
}

export function AddressesPanel({ locale, addresses }: { locale: Locale; addresses: Address[] }) {
  const t = copy[locale];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-mauve-deep dark:text-champagne" aria-hidden />
        <div>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{t.addresses}</h2>
          <p className="text-xs text-muted dark:text-ivory/50">{t.addressesText}</p>
        </div>
      </div>

      {addresses.length === 0 ? (
        <p className="rounded-card border border-line p-6 text-center text-sm text-muted dark:border-ivory/10 dark:text-ivory/50">{t.empty}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="rounded-card border border-line bg-paper p-4 dark:border-ivory/10 dark:bg-night-raised">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink dark:text-ivory">{address.label}{address.isDefault && <span className="ml-2 rounded-full bg-copper/10 px-2 py-0.5 text-[10px] font-semibold text-mauve-deep dark:text-champagne">{t.default}</span>}</p>
                  <p className="mt-1 text-sm text-ink/75 dark:text-ivory/65">{address.address}</p>
                  {address.reference && <p className="text-xs text-muted dark:text-ivory/45">{address.reference}</p>}
                </div>
                <form action={deleteAddressAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={address.id} />
                  <button type="submit" aria-label={t.remove} className="text-muted transition hover:text-red-500 dark:text-ivory/50"><Trash2 className="h-4 w-4" /></button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form action={saveAddressAction} className="grid gap-3 rounded-card border border-line bg-paper p-4 sm:grid-cols-2 dark:border-ivory/10 dark:bg-night-raised">
        <input type="hidden" name="locale" value={locale} />
        <label className="space-y-1 text-sm"><span className="text-ink/75 dark:text-ivory/65">{t.label}</span><input name="label" placeholder={t.label} className={inputClass} /></label>
        <label className="space-y-1 text-sm"><span className="text-ink/75 dark:text-ivory/65">{t.reference}</span><input name="reference" className={inputClass} /></label>
        <label className="space-y-1 text-sm sm:col-span-2"><span className="text-ink/75 dark:text-ivory/65">{t.address}</span><input name="address" required minLength={5} placeholder={t.address} className={inputClass} /></label>
        <label className="flex items-center gap-2 text-sm text-ink/75 sm:col-span-2 dark:text-ivory/65"><input type="checkbox" name="isDefault" className="h-4 w-4 accent-forest" /> {t.default}</label>
        <button type="submit" className="inline-flex min-h-10 items-center justify-center rounded-full bg-forest px-5 py-2 text-sm font-semibold text-ivory sm:col-span-2 sm:w-fit">{t.add}</button>
      </form>
    </div>
  );
}
