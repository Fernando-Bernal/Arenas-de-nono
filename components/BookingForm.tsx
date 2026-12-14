"use client";

import { useActionState } from "react";
import { SOURCES } from "@/lib/format";

type Option = { id: number; name: string };
type Defaults = {
  property_id?: number;
  client_id?: number;
  check_in?: string;
  check_out?: string;
  guests?: number | null;
  source?: string;
  total_amount?: string;
  currency?: string;
  notes?: string | null;
};

const input = "field";

export default function BookingForm({
  action,
  properties,
  clients,
  defaults = {},
  isNew,
}: {
  action: (prev: string | undefined, fd: FormData) => Promise<string | undefined>;
  properties: Option[];
  clients: Option[];
  defaults?: Defaults;
  isNew: boolean;
}) {
  const [error, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="grid gap-5 text-sm [&_label]:grid [&_label]:min-w-0 [&_label]:gap-1.5 [&_label]:font-medium [&_label]:text-ink/70">
      <label>
        Propiedad
        <select name="property_id" defaultValue={defaults.property_id} required className={input}>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Cliente
        <select name="client_id" defaultValue={defaults.client_id ?? ""} className={input}>
          <option value="">{isNew ? "— Sin cliente / cliente nuevo (abajo) —" : "— Sin cliente —"}</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {isNew && (
        <div className="grid grid-cols-2 gap-3">
          <input name="new_client_name" placeholder="Nombre del cliente nuevo" className={input} />
          <input name="new_client_dni" placeholder="DNI" className={input} />
          <input name="new_client_email" type="email" placeholder="Email" className={input} />
          <input name="new_client_phone" placeholder="Teléfono" className={input} />
          <input name="new_client_patente" placeholder="Patente" className={`${input} col-span-2`} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label>
          Entrada
          <input type="date" name="check_in" defaultValue={defaults.check_in} required className={input} />
        </label>
        <label>
          Salida
          <input type="date" name="check_out" defaultValue={defaults.check_out} required className={input} />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label>
          Huéspedes
          <input type="number" min={1} name="guests" defaultValue={defaults.guests ?? ""} className={input} />
        </label>
        <label>
          Origen
          <select name="source" defaultValue={defaults.source ?? "directo"} className={input}>
            {Object.entries(SOURCES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label>
          Monto total
          <input
            type="number"
            step="0.01"
            min={0}
            name="total_amount"
            defaultValue={defaults.total_amount}
            required
            className={input}
          />
        </label>
        <label>
          Moneda
          <select name="currency" defaultValue={defaults.currency ?? "ARS"} className={input}>
            <option>ARS</option>
            <option>USD</option>
          </select>
        </label>
      </div>

      <label>
        Notas
        <textarea name="notes" defaultValue={defaults.notes ?? ""} rows={2} className={input} />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="btn">
        Guardar
      </button>
    </form>
  );
}
