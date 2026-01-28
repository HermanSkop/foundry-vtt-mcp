/**
 * Permission Service
 * Centralized permission checking and validation
 */

import type { IPermissionService } from './interfaces.js';

export class PermissionService implements IPermissionService {
  /**
   * Validate if user has required permission level for an actor
   */
  validateUserPermission(userId: string, actorId: string, permissionLevel: number): boolean {
    const actor = game.actors?.get(actorId);
    if (!actor) {
      return false;
    }

    const user = game.users?.get(userId);
    if (!user) {
      return false;
    }

    // Get user's permission level for this actor
    const userPermission = (actor as any).getUserLevel?.(user) ?? 0;
    return userPermission >= permissionLevel;
  }

  /**
   * Validate GM access - returns silent failure for non-GM users
   * Used for security-sensitive operations
   */
  validateGMAccess(): { allowed: boolean; error?: string } {
    if (!game.user?.isGM) {
      // Silent failure - no error message for non-GM users (security)
      return { allowed: false };
    }
    return { allowed: true };
  }

  /**
   * Check if current user is GM
   */
  isGM(): boolean {
    return game.user?.isGM ?? false;
  }

  /**
   * Check if user has at least observer permission on actor
   */
  canObserveActor(actorId: string, userId?: string): boolean {
    const actor = game.actors?.get(actorId);
    if (!actor) return false;

    const targetUserId = userId || game.user?.id;
    if (!targetUserId) return false;

    const user = game.users?.get(targetUserId);
    if (!user) return false;

    // OBSERVER = 1, OWNER = 3
    const permission = (actor as any).getUserLevel?.(user) ?? 0;
    return permission >= 1;
  }

  /**
   * Check if user has owner permission on actor
   */
  canEditActor(actorId: string, userId?: string): boolean {
    const actor = game.actors?.get(actorId);
    if (!actor) return false;

    const targetUserId = userId || game.user?.id;
    if (!targetUserId) return false;

    const user = game.users?.get(targetUserId);
    if (!user) return false;

    // OWNER = 3
    const permission = (actor as any).getUserLevel?.(user) ?? 0;
    return permission >= 3;
  }
}
