/**
 * Phone number formatting utilities
 */

/**
 * Formats a phone number for display (e.g., +21654021234 -> +216 54 021 234)
 */
export const formatPhoneNumberForDisplay = (phoneNumber: string): string => {
  if (!phoneNumber) return '';
  
  // Remove all non-digit characters except +
  const cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // If it doesn't start with +, add it
  const normalized = cleaned.startsWith('+') ? cleaned : '+' + cleaned;
  
  // Format based on country code
  if (normalized.startsWith('+216')) {
    // Tunisia format: +216 54 021 234
    const digits = normalized.substring(4); // Remove +216
    if (digits.length === 8) {
      return `+216 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
    }
  } else if (normalized.startsWith('+1')) {
    // US/Canada format: +1 (555) 123-4567
    const digits = normalized.substring(2); // Remove +1
    if (digits.length === 10) {
      return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
  } else if (normalized.startsWith('+44')) {
    // UK format: +44 20 1234 5678
    const digits = normalized.substring(3); // Remove +44
    if (digits.length === 10) {
      return `+44 ${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}`;
    }
  } else if (normalized.startsWith('+33')) {
    // France format: +33 1 23 45 67 89
    const digits = normalized.substring(3); // Remove +33
    if (digits.length === 9) {
      return `+33 ${digits.slice(0, 1)} ${digits.slice(1, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7)}`;
    }
  }
  
  // Default formatting for other countries: group by 3-4 digits
  const digits = normalized.replace('+', '');
  if (digits.length <= 3) return normalized;
  
  const groups = [];
  for (let i = 0; i < digits.length; i += 3) {
    groups.push(digits.slice(i, i + 3));
  }
  
  return '+' + groups.join(' ');
};

/**
 * Normalizes phone number for storage (removes formatting, keeps only + and digits)
 */
export const normalizePhoneNumber = (phoneNumber: string): string => {
  if (!phoneNumber) return '';
  
  // Remove all non-digit characters except +
  const cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // Ensure it starts with +
  if (!cleaned.startsWith('+')) {
    return '+' + cleaned;
  }
  
  return cleaned;
};

/**
 * Validates phone number format (basic validation)
 */
export const isValidPhoneNumber = (phoneNumber: string): boolean => {
  if (!phoneNumber) return false;
  
  // Remove formatting for validation
  const normalized = normalizePhoneNumber(phoneNumber);
  
  // Basic E.164 format: + followed by 8-15 digits
  return /^\+\d{8,15}$/.test(normalized);
};

/**
 * Formats phone number for input field (allows spaces, dashes, parentheses)
 */
export const formatPhoneNumberForInput = (value: string): string => {
  if (!value) return '';
  
  // Remove all non-digit characters except +
  let cleaned = value.replace(/[^\d+]/g, '');
  
  // Add + at the beginning if not present and digits exist
  if (!cleaned.startsWith('+') && cleaned.length > 0) {
    cleaned = '+' + cleaned;
  }
  
  return cleaned;
};
