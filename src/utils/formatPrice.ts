export const formatPrice = (value: number): string =>
  value.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/** Cena z walutą, np. „12,30 zł”. */
export const formatPLN = (value: number): string => `${formatPrice(value)} zł`;
