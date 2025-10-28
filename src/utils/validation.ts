export interface ValidationErrors {
  [key: string]: string;
}

/**
 * Checks if a value should be considered empty for validation purposes.
 * Treats: undefined, null, empty string, string of only whitespace as empty.
 */
export const isEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' && value.trim().length === 0) return true;
  return false;
};

/**
 * Parses an HH:mm time string into a fixed UTC date for safe comparisons.
 * This avoids timezone/DST issues by anchoring at 2000-01-01 UTC.
 */
export const parseTime = (time: string): Date => {
  const [h, m] = time.split(':');
  const hours = Number(h || 0);
  const minutes = Number(m || 0);
  return new Date(Date.UTC(2000, 0, 1, hours, minutes, 0, 0));
};

/**
 * Validates email address format.
 * - Requires a value
 * - Uses a simple RFC-like pattern
 * @param email The email address to validate
 * @returns Error message or empty string if valid
 */
export const validateEmail = (email: string): string => {
  if (isEmpty(email)) return 'Email is required';
  // Basic email pattern: text@text.domain
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // simple RFC-like match
  if (!emailRegex.test(email)) return 'Invalid email format';
  return '';
};

/**
 * Validates a 10-digit phone number (digits only after normalization).
 * - Requires a value
 * - Strips spaces and hyphens before testing
 * @param phone The phone string to validate
 * @returns Error message or empty string if valid
 */
export const validatePhone = (phone: string): string => {
  if (isEmpty(phone)) return 'Contact number is required';
  const normalized = phone.replace(/[\s-]/g, '');
  const tenDigits = /^[0-9]{10}$/; // exactly 10 digits
  if (!tenDigits.test(normalized)) {
    return 'Contact number must be 10 digits';
  }
  return '';
};

/**
 * Validates password strength.
 * - Requires min length 8
 * - Requires uppercase, lowercase, number and special char
 * @param password The password string to validate
 * @returns Error message or empty string if valid
 */
export const validatePassword = (password: string): string => {
  if (isEmpty(password)) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  const upper = /[A-Z]/; // at least one uppercase
  const lower = /[a-z]/; // at least one lowercase
  const digit = /[0-9]/; // at least one digit
  const special = /[!@#$%^&*(),.?":{}|<>]/; // at least one special character
  if (!upper.test(password)) return 'Password must contain at least one uppercase letter';
  if (!lower.test(password)) return 'Password must contain at least one lowercase letter';
  if (!digit.test(password)) return 'Password must contain at least one number';
  if (!special.test(password)) return 'Password must contain at least one special character';
  return '';
};

/**
 * Validates an uploaded image file by MIME type and size.
 * - Accepts JPG, JPEG, PNG, WEBP
 * - Size limit is configurable (default 1MB)
 * @param file The File or null
 * @param maxSizeBytes Optional max file size in bytes (default 1MB)
 * @returns Error message or empty string if valid
 */
export const validateFile = (file: File | null, maxSizeBytes: number = 1024 * 1024): string => {
  if (!file) return '';
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return 'Only JPG, PNG or WEBP files are allowed';
  }
  if (file.size > maxSizeBytes) {
    return 'File size must be less than 1MB';
  }
  return '';
};

/**
 * Validates that a value is present (non-empty).
 * @param value The value to check
 * @param fieldName The field display name for the error message
 * @returns Error message or empty string if valid
 */
export const validateRequired = (value: string | number, fieldName: string): string => {
  if (isEmpty(value) && value !== 0) return `${fieldName} is required`;
  return '';
};

/**
 * Validates that end time is after start time.
 * Uses UTC-anchored dates to avoid timezone/DST issues.
 * @param startTime HH:mm start time
 * @param endTime HH:mm end time
 * @returns Error message or empty string if valid
 */
export const validateTimeSlot = (startTime: string, endTime: string): string => {
  if (isEmpty(startTime) || isEmpty(endTime)) return 'Both start and end times are required';
  const start = parseTime(startTime);
  const end = parseTime(endTime);
  if (end.getTime() <= start.getTime()) {
    return 'End time must be after start time';
  }
  return '';
};

/**
 * Checks whether a time slot overlaps any existing slot.
 * Boundaries are considered overlapping when touching (inclusive start, exclusive end).
 * Uses UTC-anchored dates for safe comparisons.
 * @param newSlot The new time slot
 * @param existingSlots The existing time slots to compare against
 * @returns True if overlapping, else false
 */
export const checkTimeSlotOverlap = (
  newSlot: { startTime: string; endTime: string },
  existingSlots: { startTime: string; endTime: string }[]
): boolean => {
  const newStart = parseTime(newSlot.startTime);
  const newEnd = parseTime(newSlot.endTime);
  const newStartMs = newStart.getTime();
  const newEndMs = newEnd.getTime();

  return existingSlots.some((slot) => {
    const existingStartMs = parseTime(slot.startTime).getTime();
    const existingEndMs = parseTime(slot.endTime).getTime();
    return (
      (newStartMs >= existingStartMs && newStartMs < existingEndMs) ||
      (newEndMs > existingStartMs && newEndMs <= existingEndMs) ||
      (newStartMs <= existingStartMs && newEndMs >= existingEndMs)
    );
  });
};