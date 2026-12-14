const CATEGORIES = ["Limpieza", "Servicios", "DirecTV", "Mantenimiento", "Impuestos", "Insumos", "Otros"];
const label = "grid gap-1.5 text-sm font-medium text-ink/70";

type Defaults = {
  property_id?: number;
  date?: string;
  category?: string;
  amount?: string;
  currency?: string;
  notes?: string | null;
};

export default function ExpenseForm({
  action,
  properties,
  defaults = {},
  submitLabel,
}: {
  action: (fd: FormData) => Promise<void>;
  properties: { id: number; name: string }[];
  defaults?: Defaults;
  submitLabel: string;
}) {
  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <label className={label}>
        Propiedad
        <select name="property_id" defaultValue={defaults.property_id} required className="field w-auto!">
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Fecha
        <input type="date" name="date" defaultValue={defaults.date} required className="field w-auto!" />
      </label>
      <label className={label}>
        Categoría
        <input
          name="category"
          list="categories"
          defaultValue={defaults.category}
          placeholder="Limpieza, luz…"
          required
          className="field w-44!"
        />
        <datalist id="categories">
          {CATEGORIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <label className={label}>
        Monto
        <input type="number" name="amount" step="0.01" min={0} defaultValue={defaults.amount} required className="field w-32!" />
      </label>
      <label className={label}>
        Moneda
        <select name="currency" defaultValue={defaults.currency ?? "ARS"} className="field w-auto!">
          <option>ARS</option>
          <option>USD</option>
        </select>
      </label>
      <label className={`${label} min-w-48 flex-1`}>
        Notas
        <input name="notes" defaultValue={defaults.notes ?? ""} placeholder="Opcional" className="field" />
      </label>
      <button className="btn">{submitLabel}</button>
    </form>
  );
}
