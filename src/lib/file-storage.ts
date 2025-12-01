// Simple file-based storage for demo purposes
// In production, you would use a proper database like MongoDB, PostgreSQL, etc.

import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    // Directory might already exist, that's ok
  }
}

// User storage interface
interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  isAdmin: boolean;
  isActive: boolean;
  createdAt: string;
  loginAttempts: number;
  lockoutUntil?: string;
  lastLoginAt?: string;
}

interface StoredSession {
  sessionId: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  ipAddress: string;
  userAgent: string;
  isRevoked: boolean;
}

// Load users from file
export async function loadUsers(): Promise<Map<string, StoredUser>> {
  await ensureDataDir();
  
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    const usersArray = JSON.parse(data);
    const users = new Map<string, StoredUser>();
    
    usersArray.forEach((user: StoredUser) => {
      users.set(user.email, user);
    });
    
    return users;
  } catch (error) {
    // File doesn't exist yet, return empty map
    return new Map();
  }
}

// Save users to file
export async function saveUsers(users: Map<string, StoredUser>): Promise<void> {
  await ensureDataDir();
  
  const usersArray = Array.from(users.values());
  await fs.writeFile(USERS_FILE, JSON.stringify(usersArray, null, 2));
}

// Load sessions from file
export async function loadSessions(): Promise<Map<string, StoredSession>> {
  await ensureDataDir();
  
  try {
    const data = await fs.readFile(SESSIONS_FILE, 'utf8');
    const sessionsArray = JSON.parse(data);
    const sessions = new Map<string, StoredSession>();
    
    sessionsArray.forEach((session: StoredSession) => {
      sessions.set(session.sessionId, session);
    });
    
    return sessions;
  } catch (error) {
    // File doesn't exist yet, return empty map
    return new Map();
  }
}

// Save sessions to file
export async function saveSessions(sessions: Map<string, StoredSession>): Promise<void> {
  await ensureDataDir();
  
  const sessionsArray = Array.from(sessions.values());
  await fs.writeFile(SESSIONS_FILE, JSON.stringify(sessionsArray, null, 2));
}

// Helper function to clean expired sessions
export async function cleanExpiredSessions(): Promise<void> {
  const sessions = await loadSessions();
  const now = new Date();
  let hasChanges = false;
  
  for (const [sessionId, session] of sessions.entries()) {
    if (new Date(session.expiresAt) < now || session.isRevoked) {
      sessions.delete(sessionId);
      hasChanges = true;
    }
  }
  
  if (hasChanges) {
    await saveSessions(sessions);
  }
}
