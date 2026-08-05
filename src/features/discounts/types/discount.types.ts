export type DiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT';
export type DiscountStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
export type DiscountApplicationMode = 'AUTOMATIC' | 'MANUAL_ASSIGNMENT';
export type DiscountDurationType =
  | 'ONCE'
  | 'FIRST_RENEWAL'
  | 'LIMITED_CYCLES'
  | 'RECURRING_UNTIL_END_DATE';

export type MasterDiscount = {
  id: string;
  code: string;
  name: string;
  internalDescription: string | null;
  customerDescription: string | null;
  discountType: DiscountType;
  percentageBasisPoints: number | null;
  fixedAmountPaise: number | null;
  maximumDiscountPaise: number | null;
  minimumSubtotalPaise: number | null;
  currency: string;
  status: DiscountStatus;
  applicationMode: DiscountApplicationMode;
  durationType: DiscountDurationType;
  recurrenceCount: number | null;
  priority: number;
  stackable: boolean;
  exclusive: boolean;
  autoApply: boolean;
  startAt: string | null;
  endAt: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  _count?: {
    assignments: number;
    redemptions?: number;
  };
};

export type MasterDiscountPayload = {
  code: string;
  name: string;
  internalDescription?: string | null;
  customerDescription?: string | null;
  discountType: DiscountType;
  percentageBasisPoints?: number | null;
  fixedAmountPaise?: number | null;
  maximumDiscountPaise?: number | null;
  minimumSubtotalPaise?: number | null;
  status: DiscountStatus;
  applicationMode: DiscountApplicationMode;
  durationType: DiscountDurationType;
  recurrenceCount?: number | null;
  priority?: number;
  stackable?: boolean;
  exclusive?: boolean;
  autoApply?: boolean;
  startAt?: string | null;
  endAt?: string | null;
};

export type MasterDiscountListParams = {
  applicationMode?: DiscountApplicationMode;
  status?: DiscountStatus;
  search?: string;
  includeArchived?: boolean;
};
