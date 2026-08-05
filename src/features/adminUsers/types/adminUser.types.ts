export type AdminUser = {
  id: string;
  username: string;
  displayName: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminUserPayload = {
  username: string;
  password: string;
  displayName?: string;
};

export type UpdateAdminUserPayload = {
  displayName?: string | null;
  isActive?: boolean;
};
