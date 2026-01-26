// Profile Types
export interface Profile {
  userId: number;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  profile: {
    customerId: number;
    fullName: string;
    phoneNumber: string | null;
    loyaltyPoints: number;
  } | null;
  profileType: 'customer' | 'employee' | null;
  // Legacy support
  customer?: {
    customerId: number;
    fullName: string;
    phoneNumber?: string;
    loyaltyPoints?: number;
  };
}

export interface UpdateProfileRequest {
  fullName?: string;
  phoneNumber?: string;
  email?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
