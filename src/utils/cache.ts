import { Context, Next } from 'hono';

// Cache headers utility for different content types
interface CacheConfig {
  maxAge: number;           // Cache duration in seconds
  staleWhileRevalidate?: number;  // Time to serve stale while revalidating
  isPublic?: boolean;       // Whether cache is public (CDN) or private
  mustRevalidate?: boolean; // Force revalidation after max-age
}

// Predefined cache configurations
export const cacheConfigs = {
  // Static assets - long cache
  static: {
    maxAge: 31536000,  // 1 year
    isPublic: true
  },
  // API responses - short cache for dynamic content
  api: {
    maxAge: 60,  // 1 minute
    staleWhileRevalidate: 300,  // 5 minutes
    isPublic: false
  },
  // Public content like lessons, stories - medium cache
  content: {
    maxAge: 300,  // 5 minutes
    staleWhileRevalidate: 600,  // 10 minutes
    isPublic: true
  },
  // User-specific data - no cache
  private: {
    maxAge: 0,
    isPublic: false,
    mustRevalidate: true
  },
  // Immutable content
  immutable: {
    maxAge: 31536000,
    isPublic: true
  }
};

// Generate Cache-Control header value
export function generateCacheControl(config: CacheConfig): string {
  const parts: string[] = [];
  
  if (config.isPublic) {
    parts.push('public');
  } else {
    parts.push('private');
  }
  
  parts.push(`max-age=${config.maxAge}`);
  
  if (config.staleWhileRevalidate) {
    parts.push(`stale-while-revalidate=${config.staleWhileRevalidate}`);
  }
  
  if (config.mustRevalidate) {
    parts.push('must-revalidate');
  }
  
  return parts.join(', ');
}

// Caching middleware factory
export function cache(config: CacheConfig) {
  return async (c: Context, next: Next) => {
    await next();
    
    // Only cache successful GET requests
    if (c.req.method === 'GET' && c.res.status >= 200 && c.res.status < 300) {
      c.header('Cache-Control', generateCacheControl(config));
      
      // Add Vary header for proper cache key generation
      c.header('Vary', 'Accept, Accept-Encoding, Authorization');
      
      // Add ETag for conditional requests (simple hash based on response)
      // In production, use a proper content-based hash
      const etag = `"${Date.now().toString(36)}"`;
      c.header('ETag', etag);
    }
  };
}

// No-cache middleware for sensitive endpoints
export function noCache() {
  return async (c: Context, next: Next) => {
    await next();
    c.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    c.header('Pragma', 'no-cache');
    c.header('Expires', '0');
  };
}

// Pre-configured middleware
export const staticCache = cache(cacheConfigs.static);
export const apiCache = cache(cacheConfigs.api);
export const contentCache = cache(cacheConfigs.content);
export const privateCache = cache(cacheConfigs.private);

// Conditional caching based on authentication
export function conditionalCache(publicConfig: CacheConfig, privateConfig: CacheConfig) {
  return async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization');
    const config = authHeader ? privateConfig : publicConfig;
    
    await next();
    
    if (c.req.method === 'GET' && c.res.status >= 200 && c.res.status < 300) {
      c.header('Cache-Control', generateCacheControl(config));
      c.header('Vary', 'Accept, Accept-Encoding, Authorization');
    }
  };
}
