export const money = (amount: number | string, currency: string) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency }).format(Number(amount));

export const SOURCES: Record<string, string> = {
  airbnb: "Airbnb",
  alquiler_argentina: "Alquiler Argentina",
  directo: "Directo",
  otro: "Otro",
};

export const PAYMENT_KINDS = { seña: "Seña", saldo: "Saldo", otro: "Otro" } as const;
