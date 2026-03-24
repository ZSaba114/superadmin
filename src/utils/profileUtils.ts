interface UserProfile {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  address?: string;
  dateOfBirth?: Date;
  profilePhotoUrl?: string;
  role: string;
  status: string;
  lastLogin?: Date;
  isVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
  };
}

export const isProfileIncomplete = (profile: UserProfile | null): boolean => {
  if (!profile) return true;

  // Check required fields that should be filled for a complete profile
  const requiredFields = [
    profile.firstName,
    profile.lastName,
  ];

  // Check if any required field is missing or empty
  const hasRequiredFields = requiredFields.every(field => 
    field && field.trim().length > 0
  );

  // Check optional fields that would make a profile more complete
  const hasOptionalFields = !!(profile.phoneNumber || profile.address || profile.dateOfBirth || profile.profilePhotoUrl);

  // Profile is considered incomplete if:
  // 1. Required fields are missing
  // 2. No optional fields are filled (very basic profile)
  return !hasRequiredFields || !hasOptionalFields;
};

export const getProfileCompletionPercentage = (profile: UserProfile | null): number => {
  if (!profile) return 0;

  const fields = [
    profile.firstName,
    profile.lastName,
    profile.phoneNumber,
    profile.address,
    profile.dateOfBirth,
    profile.profilePhotoUrl,
    profile.social?.facebook,
    profile.social?.twitter,
    profile.social?.instagram,
  ];

  const filledFields = fields.filter(field => field && field.toString().trim().length > 0).length;
  return Math.round((filledFields / fields.length) * 100);
};
