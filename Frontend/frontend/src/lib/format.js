const priceFmt = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" });

/** 29.5 → « 29,50 $ » (format canadien-français). */
export const formatPrice = (value) => priceFmt.format(Number(value) || 0);
