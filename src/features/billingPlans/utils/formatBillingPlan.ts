export const formatPaisePerUnit = (paise: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export const rupeesToPaise = (rupees: number) => Math.round(rupees * 100);

export const paiseToRupees = (paise: number) => paise / 100;
