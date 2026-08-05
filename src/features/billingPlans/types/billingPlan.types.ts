export type BillingPlanPricing = {
  id: string;
  pricePerUnitPaise: number;
  currency: string;
  gstPercent: number;
  effectiveFrom: string;
  effectiveTo: string | null;
  isActive: boolean;
};

export type BillingPlan = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  freePropertyLimit: number;
  freeOccupiedUnits: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  activePricing: BillingPlanPricing | null;
  subscriptionCount: number;
  pricingHistory?: BillingPlanPricing[];
};

export type BillingPlanListParams = {
  search?: string;
  isActive?: boolean;
};

export type BillingPlanPayload = {
  code: string;
  name: string;
  description?: string | null;
  freePropertyLimit: number;
  freeOccupiedUnits: number;
  isActive: boolean;
  pricePerUnitPaise: number;
  currency?: string;
  gstPercent?: number;
};
