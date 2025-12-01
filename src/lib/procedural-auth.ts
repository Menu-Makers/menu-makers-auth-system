// =============================================================================
// PROCEDURAL PROGRAMMING PARADIGM - Step-by-step Authentication Flow
// =============================================================================

import { validateAndSanitizeRegistration, createRateLimiter } from './functional-utils';
import { authService, User, AdminUser, UserSession } from './auth-classes';

// Global rate limiter for login attempts
const loginRateLimiter = createRateLimiter(5, 15 * 60 * 1000); // 5 attempts per 15 minutes
const registrationAttempts = new Map<string, { count: number; lastAttempt: number }>();
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();

/**
 * PROCEDURAL FUNCTION: User Registration Flow
 * Step-by-step registration process with validation and error handling
 */
export async function registerUserProcedural(
  email: string,
  password: string,
  confirmPassword: string,
  ipAddress: string,
  isAdmin: boolean = false
): Promise<{
  success: boolean;
  user?: User | AdminUser;
  errors?: string[];
  message?: string;
}> {
  console.log('🔄 Starting user registration procedure...');

  // STEP 1: Check rate limiting for registration attempts
  console.log('📝 Step 1: Checking rate limits for registration...');
  const rateLimitKey = `reg_${ipAddress}`;
  const attempts = registrationAttempts.get(rateLimitKey) || { count: 0, lastAttempt: 0 };
  
  if (!loginRateLimiter(attempts.count, attempts.lastAttempt)) {
    console.log('❌ Registration rate limit exceeded');
    return {
      success: false,
      errors: ['Too many registration attempts. Please try again later.']
    };
  }

  // STEP 2: Validate and sanitize input
  console.log('📝 Step 2: Validating user input...');
  const validation = validateAndSanitizeRegistration(email, password, confirmPassword);
  
  if (!validation.isValid) {
    console.log('❌ Input validation failed');
    // Record failed attempt
    registrationAttempts.set(rateLimitKey, {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    });
    
    return {
      success: false,
      errors: validation.errors
    };
  }

  // STEP 3: Check if user already exists
  console.log('📝 Step 3: Checking if user already exists...');
  const existingUser = await authService.getUserByEmail(validation.data.email);
  if (existingUser) {
    console.log('❌ User already exists');
    registrationAttempts.set(rateLimitKey, {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    });
    
    return {
      success: false,
      errors: ['An account with this email already exists']
    };
  }

  // STEP 4: Attempt to register user
  console.log('📝 Step 4: Creating new user account...');
  try {
    const newUser = await authService.registerUser(
      validation.data.email,
      validation.data.password,
      isAdmin
    );

    console.log('✅ User registration successful');
    
    // Clear registration attempts on success
    registrationAttempts.delete(rateLimitKey);
    
    return {
      success: true,
      user: newUser,
      message: 'Account created successfully'
    };

  } catch (error) {
    console.log('❌ User registration failed:', error);
    
    // Record failed attempt
    registrationAttempts.set(rateLimitKey, {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    });
    
    return {
      success: false,
      errors: [error instanceof Error ? error.message : 'Registration failed']
    };
  }
}

/**
 * PROCEDURAL FUNCTION: User Login Flow
 * Step-by-step authentication process with security checks
 */
export async function loginUserProcedural(
  email: string,
  password: string,
  ipAddress: string,
  userAgent: string
): Promise<{
  success: boolean;
  user?: User | AdminUser;
  session?: UserSession;
  errors?: string[];
  message?: string;
}> {
  console.log('🔄 Starting user login procedure...');

  // STEP 1: Check rate limiting for login attempts
  console.log('📝 Step 1: Checking rate limits for login...');
  const rateLimitKey = `login_${ipAddress}`;
  const attempts = loginAttempts.get(rateLimitKey) || { count: 0, lastAttempt: 0 };
  
  if (!loginRateLimiter(attempts.count, attempts.lastAttempt)) {
    console.log('❌ Login rate limit exceeded');
    return {
      success: false,
      errors: ['Too many login attempts. Please try again later.']
    };
  }

  // STEP 2: Validate basic input format
  console.log('📝 Step 2: Validating input format...');
  if (!email || !password) {
    console.log('❌ Missing required fields');
    loginAttempts.set(rateLimitKey, {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    });
    
    return {
      success: false,
      errors: ['Email and password are required']
    };
  }

  // STEP 3: Sanitize email input
  console.log('📝 Step 3: Sanitizing email input...');
  const sanitizedEmail = email.toLowerCase().trim();
  
  // STEP 4: Check if user exists
  console.log('📝 Step 4: Checking if user exists...');
  const user = await authService.getUserByEmail(sanitizedEmail);
  if (!user) {
    console.log('❌ User not found');
    loginAttempts.set(rateLimitKey, {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    });
    
    return {
      success: false,
      errors: ['Invalid email or password']
    };
  }

  // STEP 5: Check if account is active
  console.log('📝 Step 5: Checking account status...');
  if (!user.isActive) {
    console.log('❌ Account is deactivated');
    loginAttempts.set(rateLimitKey, {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    });
    
    return {
      success: false,
      errors: ['Account is deactivated. Please contact support.']
    };
  }

  // STEP 6: Attempt authentication
  console.log('📝 Step 6: Attempting authentication...');
  try {
    const authResult = await authService.authenticateUser(
      sanitizedEmail,
      password,
      ipAddress,
      userAgent
    );

    if (!authResult) {
      console.log('❌ Authentication failed');
      loginAttempts.set(rateLimitKey, {
        count: attempts.count + 1,
        lastAttempt: Date.now()
      });
      
      return {
        success: false,
        errors: ['Invalid email or password']
      };
    }

    console.log('✅ User authentication successful');
    
    // Clear login attempts on success
    loginAttempts.delete(rateLimitKey);
    
    return {
      success: true,
      user: authResult.user,
      session: authResult.session,
      message: 'Login successful'
    };

  } catch (error) {
    console.log('❌ Authentication error:', error);
    
    // Record failed attempt
    loginAttempts.set(rateLimitKey, {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    });
    
    return {
      success: false,
      errors: [error instanceof Error ? error.message : 'Login failed']
    };
  }
}

/**
 * PROCEDURAL FUNCTION: Session Validation Flow
 * Step-by-step process to validate user session
 */
export async function validateUserSessionProcedural(sessionId: string): Promise<{
  success: boolean;
  user?: User | AdminUser;
  session?: UserSession;
  errors?: string[];
}> {
  console.log('🔄 Starting session validation procedure...');

  // STEP 1: Check if session ID is provided
  console.log('📝 Step 1: Checking session ID...');
  if (!sessionId) {
    console.log('❌ No session ID provided');
    return {
      success: false,
      errors: ['No session ID provided']
    };
  }

  // STEP 2: Validate session format
  console.log('📝 Step 2: Validating session format...');
  if (sessionId.length !== 64) { // Our tokens are 64 characters hex
    console.log('❌ Invalid session format');
    return {
      success: false,
      errors: ['Invalid session format']
    };
  }

  // STEP 3: Look up session in authentication service
  console.log('📝 Step 3: Looking up session...');
  const sessionValidation = await authService.validateSession(sessionId);
  
  if (!sessionValidation) {
    console.log('❌ Session not found or expired');
    return {
      success: false,
      errors: ['Session not found or expired']
    };
  }

  // STEP 4: Verify user account is still active
  console.log('📝 Step 4: Verifying user account status...');
  if (!sessionValidation.user.isActive) {
    console.log('❌ User account is deactivated');
    return {
      success: false,
      errors: ['User account is deactivated']
    };
  }

  console.log('✅ Session validation successful');
  return {
    success: true,
    user: sessionValidation.user,
    session: sessionValidation.session
  };
}

/**
 * PROCEDURAL FUNCTION: User Logout Flow
 * Step-by-step process to logout user and invalidate session
 */
export async function logoutUserProcedural(sessionId: string): Promise<{
  success: boolean;
  message?: string;
  errors?: string[];
}> {
  console.log('🔄 Starting user logout procedure...');

  // STEP 1: Validate session ID
  console.log('📝 Step 1: Validating session ID...');
  if (!sessionId) {
    console.log('❌ No session ID provided');
    return {
      success: false,
      errors: ['No session ID provided']
    };
  }

  // STEP 2: Attempt to revoke session
  console.log('📝 Step 2: Revoking session...');
  const revoked = await authService.revokeSession(sessionId);
  
  if (!revoked) {
    console.log('❌ Session not found or already revoked');
    return {
      success: false,
      errors: ['Session not found or already revoked']
    };
  }

  console.log('✅ User logout successful');
  return {
    success: true,
    message: 'Logout successful'
  };
}

/**
 * PROCEDURAL FUNCTION: Password Change Flow
 * Step-by-step process to change user password
 */
export async function changePasswordProcedural(
  sessionId: string,
  currentPassword: string,
  newPassword: string,
  confirmNewPassword: string
): Promise<{
  success: boolean;
  message?: string;
  errors?: string[];
}> {
  console.log('🔄 Starting password change procedure...');

  // STEP 1: Validate session
  console.log('📝 Step 1: Validating user session...');
  const sessionValidation = await validateUserSessionProcedural(sessionId);
  
  if (!sessionValidation.success || !sessionValidation.user) {
    console.log('❌ Session validation failed');
    return {
      success: false,
      errors: sessionValidation.errors || ['Session validation failed']
    };
  }

  // STEP 2: Verify current password
  console.log('📝 Step 2: Verifying current password...');
  const isCurrentPasswordValid = await sessionValidation.user.verifyPassword(currentPassword);
  
  if (!isCurrentPasswordValid) {
    console.log('❌ Current password is incorrect');
    return {
      success: false,
      errors: ['Current password is incorrect']
    };
  }

  // STEP 3: Validate new password
  console.log('📝 Step 3: Validating new password...');
  const passwordValidation = validateAndSanitizeRegistration(
    sessionValidation.user.email,
    newPassword,
    confirmNewPassword
  );
  
  if (!passwordValidation.isValid) {
    console.log('❌ New password validation failed');
    return {
      success: false,
      errors: passwordValidation.errors
    };
  }

  // STEP 4: Update password
  console.log('📝 Step 4: Updating password...');
  try {
    await sessionValidation.user.updatePassword(newPassword);
    
    // STEP 5: Revoke all other sessions for security
    console.log('📝 Step 5: Revoking other sessions for security...');
    await authService.revokeAllUserSessions(sessionValidation.user.id);
    
    console.log('✅ Password change successful');
    return {
      success: true,
      message: 'Password changed successfully. Please login again.'
    };
    
  } catch (error) {
    console.log('❌ Password update failed:', error);
    return {
      success: false,
      errors: [error instanceof Error ? error.message : 'Password update failed']
    };
  }
}

/**
 * PROCEDURAL FUNCTION: Get User Profile
 * Step-by-step process to retrieve user profile information
 */
export async function getUserProfileProcedural(sessionId: string): Promise<{
  success: boolean;
  profile?: {
    id: string;
    email: string;
    role: string;
    permissions: string[];
    createdAt: Date;
    lastLoginAt?: Date;
    loginAttempts: number;
    isLockedOut: boolean;
  };
  errors?: string[];
}> {
  console.log('🔄 Starting get user profile procedure...');

  // STEP 1: Validate session
  console.log('📝 Step 1: Validating user session...');
  const sessionValidation = await validateUserSessionProcedural(sessionId);
  
  if (!sessionValidation.success || !sessionValidation.user) {
    console.log('❌ Session validation failed');
    return {
      success: false,
      errors: sessionValidation.errors || ['Session validation failed']
    };
  }

  // STEP 2: Build user profile
  console.log('📝 Step 2: Building user profile...');
  const user = sessionValidation.user;
  
  const profile = {
    id: user.id,
    email: user.email,
    role: user.getRole(),
    permissions: user.getPermissions(),
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    loginAttempts: user.loginAttempts,
    isLockedOut: user.isLockedOut()
  };

  console.log('✅ User profile retrieved successfully');
  return {
    success: true,
    profile
  };
}
