/** Valor em reais, sem centavos. Ex.: "R$ 1.800". */
export const reais = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
