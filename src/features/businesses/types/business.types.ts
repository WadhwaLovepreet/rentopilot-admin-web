export type SubscriptionPlan = 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';
export type SubscriptionStatus =
  | 'FREE'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'GRACE_PERIOD'
  | 'CANCELLED'
  | 'HALTED';

export type BusinessListItem = {
  id: string;
  name: string;
  plan: SubscriptionPlan;
  type: string;
  createdAt: string;
  updatedAt: string;
  subscription: {
    status: SubscriptionStatus;
    subscribedCapacity: number;
    currentOccupancy: number;
    nextRenewalAt: string | null;
    planName: string;
    planCode: string;
  } | null;
  owner: { phoneNumber: string; fullName: string | null } | null;
};

export type BusinessListResponse = {
  items: BusinessListItem[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
};

export type BusinessDetail = {
  id: string;
  name: string;
  address: string | null;
  gstin: string | null;
  plan: SubscriptionPlan;
  type: string;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; phoneNumber: string; fullName: string | null; email: string | null } | null;
  subscription: {
    id: string;
    status: SubscriptionStatus;
    subscribedCapacity: number;
    currentOccupancy: number;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    nextRenewalAt: string | null;
    gracePeriodEndsAt: string | null;
    plan: { id: string; code: string; name: string };
  } | null;
  discountAssignments: Array<{
    id: string;
    status: string;
    assignedAt: string;
    assignedBy: string | null;
    reason: string | null;
    remainingCycles: number | null;
    redemptionCount: number;
    discount: {
      id: string;
      code: string;
      name: string;
      discountType: string;
      percentageBasisPoints: number | null;
      fixedAmountPaise: number | null;
      status: string;
      applicationMode: string;
    };
  }>;
};

export type ManualDiscount = {
  id: string;
  code: string;
  name: string;
  discountType: string;
  percentageBasisPoints: number | null;
  fixedAmountPaise: number | null;
  durationType: string;
  recurrenceCount: number | null;
  customerDescription: string | null;
};

export type DiscountAssignment = {
  id: string;
  status: string;
  assignedAt: string;
  assignedBy: string | null;
  reason: string | null;
  remainingCycles: number | null;
  redemptionCount: number;
  discount: {
    id: string;
    code: string;
    name: string;
    discountType: string;
    percentageBasisPoints?: number | null;
    fixedAmountPaise?: number | null;
    status: string;
    applicationMode?: string;
  };
};
