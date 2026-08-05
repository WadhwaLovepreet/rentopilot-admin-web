export type BusinessBillingSummary = {
  business: { id: string; name: string };
  subscription: {
    id: string;
    status: string;
    subscribedCapacity: number;
    currentOccupancy: number;
    gracePeriodEndsAt: string | null;
    plan: { id: string; code: string; name: string };
  } | null;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    status: string;
    invoiceKind: string;
    totalPaise: number;
    discountPaise: number;
    creditsPaise: number;
    paidAt: string | null;
    periodStart: string;
    periodEnd: string;
    createdAt: string;
  }>;
  payments: Array<{
    id: string;
    status: string;
    amountPaise: number;
    purpose: string;
    paidAt: string | null;
    createdAt: string;
    invoiceId: string | null;
  }>;
  credits: Array<{
    id: string;
    source: string;
    amountPaise: number;
    balancePaise: number;
    expiresAt: string | null;
    note: string | null;
    createdAt: string;
  }>;
  capacityHistory: Array<{
    id: string;
    capacity: number;
    monthlyPricePaise: number;
    reason: string | null;
    effectiveAt: string;
    createdAt: string;
  }>;
  paymentAttempts: Array<{
    id: string;
    status: string;
    amountPaise: number;
    errorCode: string | null;
    errorMessage: string | null;
    purpose: string;
    invoiceId: string | null;
    paymentId: string;
    createdAt: string;
  }>;
};
