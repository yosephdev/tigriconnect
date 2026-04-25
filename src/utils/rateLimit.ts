/// <reference lib="webworker" />
import { Context, Next } from 'hono';

// Simple in-memory rate limiter for Cloudflare Workers
// In production, consider using Cloudflare's built-in rate limiting or KV storage

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// Use a Map for rate limiting (resets on worker restart)
const rateLimitMap = new Map<string, RateLimitEntry>();

interface RateLimitConfig {
  windowMs: number;      // Time window in milliseconds
  maxRequests: number;   // Max requests per window
  message?: string;      // Custom error message
}

// Default configurations for different endpoint types
export const rateLimitConfigs = {
  // Strict limit for authentication endpoints
  auth: {
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 10,
    message: 'Too many authentication attempts. Please try again later.'
  },
  // Standard API limit
  api: {
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 100,
    message: 'Rate limit exceeded. Please slow down.'
  },
  // Relaxed limit for read operations
  read: {
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 200,
    message: 'Too many requests. Please try again later.'
  },
  // Very strict limit for resource-intensive operations
  heavy: {
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 5,
    message: 'This operation is rate limited. Please wait before trying again.'
  }
};

// Get client identifier (IP or user ID)
function getClientId(c: Context): string {
  // Try to get user ID from auth header
  const authHeader = c.req.header('Authorization');
  if (authHeader) {
    try {
      const token = authHeader.substring(7);
      const payload = JSON.parse(atob(token));
      if (payload.userId) {
        return `user:${payload.userId}`;
      }
    } catch {
      // Fall through to IP-based limiting
    }
  }

  // Fall back to IP address
  const cfConnectingIp = c.req.header('CF-Connecting-IP');
  const xForwardedFor = c.req.header('X-Forwarded-For');
  const ip = cfConnectingIp || xForwardedFor?.split(',')[0] || 'unknown';
  
  return `ip:${ip}`;
}

// Clean up old entries periodically
function cleanup() {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}

// Rate limiting middleware factory
export function rateLimit(config: RateLimitConfig) {
  return async (c: Context, next: Next) => {
    // Run cleanup occasionally (1% chance per request)
    if (Math.random() < 0.01) {
      cleanup();
    }

    const clientId = getClientId(c);
    const key = `${clientId}:${c.req.path}`;
    const now = Date.now();

    let entry = rateLimitMap.get(key);

    if (!entry || now > entry.resetTime) {
      // Create new entry or reset expired one
      entry = {
        count: 1,
        resetTime: now + config.windowMs
      };
      rateLimitMap.set(key, entry);
    } else {
      // Increment count
      entry.count++;
    }

    // Set rate limit headers
    c.header('X-RateLimit-Limit', String(config.maxRequests));
    c.header('X-RateLimit-Remaining', String(Math.max(0, config.maxRequests - entry.count)));
    c.header('X-RateLimit-Reset', String(Math.ceil(entry.resetTime / 1000)));

    // Check if rate limit exceeded
    if (entry.count > config.maxRequests) {
      c.header('Retry-After', String(Math.ceil((entry.resetTime - now) / 1000)));
      return c.json(
        { 
          error: config.message || 'Rate limit exceeded',
          retry_after: Math.ceil((entry.resetTime - now) / 1000)
        }, 
        429
      );
    }

    await next();
  };
}

// Pre-configured middleware for common use cases
export const authRateLimit = rateLimit(rateLimitConfigs.auth);
export const apiRateLimit = rateLimit(rateLimitConfigs.api);
export const readRateLimit = rateLimit(rateLimitConfigs.read);
export const heavyRateLimit = rateLimit(rateLimitConfigs.heavy);
