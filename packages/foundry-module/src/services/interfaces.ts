/**
 * Service Interfaces for Extracted Services
 * Each interface represents a focused, single-responsibility service
 */

import type { IDisposable } from '../core/Container.js';

/**
 * Permission Service
 * Handles permission checks and validation
 */
export interface IPermissionService {
  validateUserPermission(userId: string, actorId: string, permissionLevel: number): boolean;
  validateGMAccess(): { allowed: boolean; error?: string };
}

/**
 * Journal Service
 * Manages journal entries and notes
 */
export interface IJournalService extends IDisposable {
  createJournalEntry(request: {
    name: string;
    content: string;
    folderName?: string;
  }): Promise<{ id: string; name: string }>;

  listJournals(): Promise<Array<{ id: string; name: string; type: string }>>;
  getJournalContent(journalId: string): Promise<{ content: string } | null>;
  updateJournalContent(request: { journalId: string; content: string }): Promise<{ success: boolean }>;
  getOrCreateFolder(folderName: string, type: 'JournalEntry'): Promise<string | null>;
}

/**
 * Compendium Search Service
 * Handles searching across compendium packs
 */
export interface ICompendiumSearchService {
  searchCompendiums(query: string, options?: {
    types?: string[];
    packs?: string[];
    limit?: number;
  }): Promise<any[]>;

  searchEnhancedCreatureIndex(filters: {
    challengeRating?: number;
    minCR?: number;
    maxCR?: number;
    creatureType?: string;
    hasSpells?: boolean;
    hasLegendaryActions?: boolean;
  }): Promise<any[]>;
}

/**
 * Creature Index Service
 * Manages the enhanced creature index for fast filtering
 */
export interface ICreatureIndexService extends IDisposable {
  getEnhancedIndex(): Promise<any[]>;
  rebuildIndex(): Promise<any[]>;
}

/**
 * Actor Creation Service
 * Handles creating actors from various sources
 */
export interface IActorCreationService {
  createActorFromCompendium(packId: string, actorId: string, options?: {
    name?: string;
    folder?: string;
    quantity?: number;
  }): Promise<any>;

  duplicateActor(sourceActorId: string, options?: {
    name?: string;
    quantity?: number;
  }): Promise<any[]>;
}

/**
 * Token Placement Service
 * Handles placing and managing tokens on scenes
 */
export interface ITokenPlacementService {
  addActorsToScene(sceneId: string, actorIds: string[], options?: {
    x?: number;
    y?: number;
    hidden?: boolean;
  }): Promise<any[]>;

  updateToken(tokenId: string, updates: Record<string, any>): Promise<any>;
  moveToken(tokenId: string, x: number, y: number): Promise<any>;
}

/**
 * Roll Request Service
 * Manages roll requests and button interactions
 */
export interface IRollRequestService extends IDisposable {
  createRollRequest(data: {
    label: string;
    actorIds: string[];
    rollType: string;
    dc?: number;
  }): Promise<{ success: boolean; messageId?: string }>;

  handleRollButtonClick(buttonId: string, userId: string): Promise<void>;
}
