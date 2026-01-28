/**
 * Security utilities for path handling
 * Prevents path traversal attacks and other security vulnerabilities
 */

/**
 * Sanitize a world ID to prevent path traversal attacks
 * Only allows alphanumeric characters, hyphens, and underscores
 *
 * @param rawWorldId - The raw world ID from game.world.id
 * @param logWarning - Whether to log a warning if sanitization occurs
 * @returns Sanitized world ID safe for use in file paths
 */
export function sanitizeWorldId(rawWorldId: string, logWarning = true): string {
  // Only allow alphanumeric characters, hyphens, and underscores
  const sanitized = rawWorldId.replace(/[^a-zA-Z0-9_\-]/g, '_');

  // Log warning if sanitization occurred
  if (sanitized !== rawWorldId && logWarning) {
    console.warn(`[foundry-mcp-bridge] World ID sanitized for security: "${rawWorldId}" -> "${sanitized}"`);
  }

  return sanitized;
}

/**
 * Sanitize a filename to prevent path traversal attacks
 * Only allows alphanumeric characters, hyphens, underscores, and dots
 *
 * @param rawFilename - The raw filename
 * @returns Sanitized filename safe for use in file paths
 */
export function sanitizeFilename(rawFilename: string): string {
  // Only allow alphanumeric characters, hyphens, underscores, and dots
  return rawFilename.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
}

/**
 * Build a safe world-relative path
 * Ensures the worldId is sanitized and the path doesn't escape the worlds directory
 *
 * @param worldId - The world ID (will be sanitized)
 * @param subpath - The subpath within the world directory
 * @returns Safe path relative to the worlds directory
 */
export function buildWorldPath(worldId: string, subpath: string): string {
  const safeWorldId = sanitizeWorldId(worldId);

  // Remove any leading/trailing slashes from subpath
  const safeSubpath = subpath.replace(/^\/+|\/+$/g, '');

  // Ensure subpath doesn't contain parent directory references
  if (safeSubpath.includes('..')) {
    throw new Error('Path traversal attempt detected in subpath');
  }

  return `worlds/${safeWorldId}/${safeSubpath}`;
}
