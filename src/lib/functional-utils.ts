// =============================================================================
// FUNCTIONAL PROGRAMMING PARADIGM - Pure Functions & Function Composition
// =============================================================================

import bcrypt from 'bcryptjs';
import validator from 'validator';

/**
 * Pure function for email validation
 * Input -> Output, no side effects
 */
export const validateEmail = (email: string): boolean => {
  return validator.isEmail(email);
};

/**
 * Pure function for password strength validation
 * Returns validation result object
 */
export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong';
} => {
  const errors: string[] = [];
  let strength: 'weak' | 'medium' | 'strong' = 'weak';

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  // Determine strength
  if (errors.length === 0) {
    strength = password.length >= 12 ? 'strong' : 'medium';
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength
  };
};

/**
 * Pure function for sanitizing user input
 * Removes potentially harmful characters
 */
export const sanitizeInput = (input: string): string => {
  return validator.escape(input.trim());
};

/**
 * Function composition - combining multiple validation functions
 */
export const validateUserInput = (email: string, password: string): {
  email: { isValid: boolean; sanitized: string; error?: string };
  password: { isValid: boolean; errors: string[]; strength: string };
} => {
  // Compose functions to validate email
  const sanitizedEmail = sanitizeInput(email);
  const emailValid = validateEmail(sanitizedEmail);
  
  // Validate password using pure function
  const passwordValidation = validatePassword(password);

  return {
    email: {
      isValid: emailValid,
      sanitized: sanitizedEmail,
      error: emailValid ? undefined : 'Invalid email format'
    },
    password: passwordValidation
  };
};

/**
 * Pure function for generating secure password hash
 * Async function that always produces same output for same input + salt
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
};

/**
 * Pure function for verifying password against hash
 */
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/**
 * Higher-order function for rate limiting logic
 * Returns a function that checks if action is allowed
 */
export const createRateLimiter = (maxAttempts: number, timeWindowMs: number) => {
  return (attempts: number, lastAttemptTime: number): boolean => {
    const now = Date.now();
    const timeElapsed = now - lastAttemptTime;
    
    // If enough time has passed, reset attempts
    if (timeElapsed > timeWindowMs) {
      return true;
    }
    
    // Check if under rate limit
    return attempts < maxAttempts;
  };
};

/**
 * Pure function for generating secure random tokens
 */
export const generateSecureToken = (): string => {
  const array = new Uint8Array(32);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array);
  } else {
    // Fallback for Node.js environment
    const crypto = require('crypto');
    const buffer = crypto.randomBytes(32);
    return buffer.toString('hex');
  }
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Function composition for complete input validation pipeline
 */
export const validateAndSanitizeRegistration = (
  email: string, 
  password: string, 
  confirmPassword: string
): {
  isValid: boolean;
  data: { email: string; password: string };
  errors: string[];
} => {
  const errors: string[] = [];
  
  // Validate individual fields using pure functions
  const validation = validateUserInput(email, password);
  
  // Check email validation
  if (!validation.email.isValid) {
    errors.push(validation.email.error || 'Invalid email');
  }
  
  // Check password validation
  if (!validation.password.isValid) {
    errors.push(...validation.password.errors);
  }
  
  // Check password confirmation
  if (password !== confirmPassword) {
    errors.push('Passwords do not match');
  }
  
  return {
    isValid: errors.length === 0,
    data: {
      email: validation.email.sanitized,
      password: password
    },
    errors
  };
};

/**
 * Pure function for formatting validation errors for user display
 */
export const formatErrorMessages = (errors: string[]): string => {
  return errors.length === 1 
    ? errors[0]
    : `Multiple issues found: ${errors.join(', ')}`;
};
