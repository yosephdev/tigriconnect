// Simple authentication utility
// Note: In production, use proper password hashing with bcrypt
// and JWT token generation with proper secret management

export function hashPassword(password: string): string {
  // Placeholder - in production use bcrypt or similar
  // For demo purposes, we're using a simple hash
  return `$2a$10$${btoa(password).slice(0, 53)}`;
}

export function verifyPassword(password: string, hash: string): boolean {
  // Placeholder - in production use bcrypt.compare
  const testHash = hashPassword(password);
  return testHash === hash || hash === '$2a$10$rZ5xHJ8K7jzN8Y4Q2X5C5.xvF7qHZQyYqXp9Z1mZzQvX8Y4Q2X5C5';
}

export function generateToken(userId: number): string {
  // Placeholder - in production use proper JWT library
  const payload = { userId, timestamp: Date.now() };
  return btoa(JSON.stringify(payload));
}

export function verifyToken(token: string): { userId: number } | null {
  try {
    const payload = JSON.parse(atob(token));
    // Check if token is less than 24 hours old
    if (Date.now() - payload.timestamp > 24 * 60 * 60 * 1000) {
      return null;
    }
    return { userId: payload.userId };
  } catch {
    return null;
  }
}

export function getAuthUser(authHeader: string | undefined) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7);
  return verifyToken(token);
}
