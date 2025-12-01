// =============================================================================
// OBJECT-ORIENTED PARADIGM - Classes, Encapsulation, and Inheritance
// =============================================================================

import { hashPassword, verifyPassword, generateSecureToken } from './functional-utils';
import { loadUsers, saveUsers, loadSessions, saveSessions } from './file-storage';

/**
 * Base User class demonstrating encapsulation and data modeling
 */
export abstract class BaseUser {
  protected _id: string;
  protected _email: string;
  protected _createdAt: Date;
  protected _isActive: boolean;

  constructor(id: string, email: string) {
    this._id = id;
    this._email = email;
    this._createdAt = new Date();
    this._isActive = true;
  }

  // Getter methods for controlled access to private properties
  get id(): string {
    return this._id;
  }

  get email(): string {
    return this._email;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  // Abstract method to be implemented by subclasses
  abstract getRole(): string;
  abstract getPermissions(): string[];

  // Common method for all users
  deactivate(): void {
    this._isActive = false;
  }

  activate(): void {
    this._isActive = true;
  }

  toJSON(): object {
    return {
      id: this._id,
      email: this._email,
      role: this.getRole(),
      createdAt: this._createdAt,
      isActive: this._isActive
    };
  }
}

/**
 * Regular User class extending BaseUser
 */
export class User extends BaseUser {
  private _passwordHash: string;
  private _lastLoginAt?: Date;
  private _loginAttempts: number;
  private _lockoutUntil?: Date;

  constructor(id: string, email: string, passwordHash: string) {
    super(id, email);
    this._passwordHash = passwordHash;
    this._loginAttempts = 0;
  }

  getRole(): string {
    return 'user';
  }

  getPermissions(): string[] {
    return ['read:profile', 'update:profile'];
  }

  async verifyPassword(password: string): Promise<boolean> {
    return verifyPassword(password, this._passwordHash);
  }

  async updatePassword(newPassword: string): Promise<void> {
    this._passwordHash = await hashPassword(newPassword);
  }

  recordLoginAttempt(successful: boolean): void {
    if (successful) {
      this._loginAttempts = 0;
      this._lastLoginAt = new Date();
      this._lockoutUntil = undefined;
    } else {
      this._loginAttempts++;
      // Lock account after 5 failed attempts for 15 minutes
      if (this._loginAttempts >= 5) {
        this._lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
    }
  }

  isLockedOut(): boolean {
    if (!this._lockoutUntil) return false;
    return new Date() < this._lockoutUntil;
  }

  get loginAttempts(): number {
    return this._loginAttempts;
  }

  get lastLoginAt(): Date | undefined {
    return this._lastLoginAt;
  }

  get lockoutUntil(): Date | undefined {
    return this._lockoutUntil;
  }

  // Methods for restoring state from storage
  restoreLoginAttempts(attempts: number): void {
    this._loginAttempts = attempts;
  }

  restoreLastLoginAt(date: Date): void {
    this._lastLoginAt = date;
  }

  restoreLockoutUntil(date: Date): void {
    this._lockoutUntil = date;
  }
}

/**
 * Admin User class extending User with additional privileges
 */
export class AdminUser extends User {
  private _adminLevel: number;

  constructor(id: string, email: string, passwordHash: string, adminLevel: number = 1) {
    super(id, email, passwordHash);
    this._adminLevel = adminLevel;
  }

  getRole(): string {
    return 'admin';
  }

  getPermissions(): string[] {
    const basePermissions = super.getPermissions();
    const adminPermissions = [
      'read:users',
      'create:users', 
      'update:users',
      'delete:users',
      'read:logs'
    ];
    
    if (this._adminLevel >= 2) {
      adminPermissions.push('manage:system', 'read:analytics');
    }

    return [...basePermissions, ...adminPermissions];
  }

  get adminLevel(): number {
    return this._adminLevel;
  }

  promoteToLevel(level: number): void {
    if (level > this._adminLevel) {
      this._adminLevel = level;
    }
  }
}

/**
 * Session class for managing user sessions
 */
export class UserSession {
  private _sessionId: string;
  private _userId: string;
  private _createdAt: Date;
  private _expiresAt: Date;
  private _ipAddress: string;
  private _userAgent: string;
  private _isRevoked: boolean;

  constructor(
    userId: string, 
    ipAddress: string, 
    userAgent: string, 
    durationMinutes: number = 60
  ) {
    this._sessionId = generateSecureToken();
    this._userId = userId;
    this._createdAt = new Date();
    this._expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);
    this._ipAddress = ipAddress;
    this._userAgent = userAgent;
    this._isRevoked = false;
  }

  get sessionId(): string {
    return this._sessionId;
  }

  get userId(): string {
    return this._userId;
  }

  get isValid(): boolean {
    return !this._isRevoked && new Date() < this._expiresAt;
  }

  get expiresAt(): Date {
    return this._expiresAt;
  }

  extend(minutes: number): void {
    if (this.isValid) {
      this._expiresAt = new Date(Date.now() + minutes * 60 * 1000);
    }
  }

  revoke(): void {
    this._isRevoked = true;
  }

  toJSON(): object {
    return {
      sessionId: this._sessionId,
      userId: this._userId,
      createdAt: this._createdAt,
      expiresAt: this._expiresAt,
      isValid: this.isValid
    };
  }
}

/**
 * Authentication Service class demonstrating service pattern with persistent storage
 */
export class AuthenticationService {
  private users: Map<string, User | AdminUser>;
  private sessions: Map<string, UserSession>;
  private emailToId: Map<string, string>;
  private isLoaded: boolean = false;

  constructor() {
    this.users = new Map();
    this.sessions = new Map();
    this.emailToId = new Map();
  }

  // Load data from files on first use
  private async ensureLoaded(): Promise<void> {
    if (this.isLoaded) return;

    try {
      // Load users
      const storedUsers = await loadUsers();
      for (const [email, userData] of storedUsers) {
        const user = userData.isAdmin 
          ? new AdminUser(userData.id, userData.email, userData.passwordHash)
          : new User(userData.id, userData.email, userData.passwordHash);
        
        // Restore state
        user.restoreLoginAttempts(userData.loginAttempts);
        if (userData.lockoutUntil) {
          user.restoreLockoutUntil(new Date(userData.lockoutUntil));
        }
        if (userData.lastLoginAt) {
          user.restoreLastLoginAt(new Date(userData.lastLoginAt));
        }
        if (!userData.isActive) {
          user.deactivate();
        }

        this.users.set(userData.id, user);
        this.emailToId.set(email, userData.id);
      }

      // Load sessions
      const storedSessions = await loadSessions();
      for (const [sessionId, sessionData] of storedSessions) {
        const session = new UserSession(
          sessionData.userId,
          sessionData.ipAddress,
          sessionData.userAgent,
          60 // Default duration
        );
        
        // Restore session state
        (session as any)._sessionId = sessionData.sessionId;
        (session as any)._createdAt = new Date(sessionData.createdAt);
        (session as any)._expiresAt = new Date(sessionData.expiresAt);
        (session as any)._isRevoked = sessionData.isRevoked;

        this.sessions.set(sessionId, session);
      }

      this.isLoaded = true;
    } catch (error) {
      console.error('Failed to load authentication data:', error);
      this.isLoaded = true; // Continue with empty state
    }
  }

  // Save current state to files
  private async saveState(): Promise<void> {
    try {
      // Save users
      const usersToSave = new Map();
      for (const [email, userId] of this.emailToId) {
        const user = this.users.get(userId);
        if (user) {
          usersToSave.set(email, {
            id: user.id,
            email: user.email,
            passwordHash: (user as any)._passwordHash,
            isAdmin: user.getRole() === 'admin',
            isActive: user.isActive,
            createdAt: user.createdAt.toISOString(),
            loginAttempts: user.loginAttempts,
            lockoutUntil: user.lockoutUntil?.toISOString(),
            lastLoginAt: user.lastLoginAt?.toISOString()
          });
        }
      }
      await saveUsers(usersToSave);

      // Save sessions
      const sessionsToSave = new Map();
      for (const [sessionId, session] of this.sessions) {
        sessionsToSave.set(sessionId, {
          sessionId: session.sessionId,
          userId: session.userId,
          createdAt: (session as any)._createdAt.toISOString(),
          expiresAt: (session as any)._expiresAt.toISOString(),
          ipAddress: (session as any)._ipAddress,
          userAgent: (session as any)._userAgent,
          isRevoked: (session as any)._isRevoked
        });
      }
      await saveSessions(sessionsToSave);
    } catch (error) {
      console.error('Failed to save authentication data:', error);
    }
  }

  async registerUser(email: string, password: string, isAdmin: boolean = false): Promise<User | AdminUser> {
    await this.ensureLoaded();
    
    // Check if user already exists
    if (this.emailToId.has(email)) {
      throw new Error('User already exists with this email');
    }

    const userId = generateSecureToken();
    const passwordHash = await hashPassword(password);
    
    const user = isAdmin 
      ? new AdminUser(userId, email, passwordHash)
      : new User(userId, email, passwordHash);

    this.users.set(userId, user);
    this.emailToId.set(email, userId);

    // Save state after registration
    await this.saveState();

    return user;
  }

  async authenticateUser(
    email: string, 
    password: string, 
    ipAddress: string, 
    userAgent: string
  ): Promise<{ user: User | AdminUser; session: UserSession } | null> {
    await this.ensureLoaded();
    
    const userId = this.emailToId.get(email);
    if (!userId) {
      return null;
    }

    const user = this.users.get(userId);
    if (!user || !user.isActive) {
      return null;
    }

    // Check if account is locked out
    if (user.isLockedOut()) {
      throw new Error(`Account is locked until ${user.lockoutUntil?.toISOString()}`);
    }

    // Verify password
    const isPasswordValid = await user.verifyPassword(password);
    
    // Record login attempt
    user.recordLoginAttempt(isPasswordValid);

    if (!isPasswordValid) {
      // Save state after failed login attempt
      await this.saveState();
      
      const attemptsLeft = 5 - user.loginAttempts;
      throw new Error(
        attemptsLeft > 0 
          ? `Invalid credentials. ${attemptsLeft} attempts remaining.`
          : 'Account has been locked due to multiple failed login attempts.'
      );
    }

    // Create session
    const session = new UserSession(userId, ipAddress, userAgent);
    this.sessions.set(session.sessionId, session);

    // Save state after successful login
    await this.saveState();

    return { user, session };
  }

  async validateSession(sessionId: string): Promise<{ user: User | AdminUser; session: UserSession } | null> {
    await this.ensureLoaded();
    
    const session = this.sessions.get(sessionId);
    if (!session || !session.isValid) {
      return null;
    }

    const user = this.users.get(session.userId);
    if (!user || !user.isActive) {
      return null;
    }

    // Extend session by 30 minutes on valid access
    session.extend(30);

    // Save updated session
    await this.saveState();

    return { user, session };
  }

  async revokeSession(sessionId: string): Promise<boolean> {
    await this.ensureLoaded();
    
    const session = this.sessions.get(sessionId);
    if (session) {
      session.revoke();
      await this.saveState();
      return true;
    }
    return false;
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await this.ensureLoaded();
    
    this.sessions.forEach((session) => {
      if (session.userId === userId) {
        session.revoke();
      }
    });
    
    await this.saveState();
  }

  async getUserByEmail(email: string): Promise<User | AdminUser | null> {
    await this.ensureLoaded();
    
    const userId = this.emailToId.get(email);
    return userId ? this.users.get(userId) || null : null;
  }

  async getAllUsers(): Promise<(User | AdminUser)[]> {
    await this.ensureLoaded();
    return Array.from(this.users.values());
  }

  async getUserStats(): Promise<{ totalUsers: number; activeUsers: number; adminUsers: number }> {
    const allUsers = await this.getAllUsers();
    return {
      totalUsers: allUsers.length,
      activeUsers: allUsers.filter(user => user.isActive).length,
      adminUsers: allUsers.filter(user => user.getRole() === 'admin').length
    };
  }
}

// Export singleton instance
export const authService = new AuthenticationService();
