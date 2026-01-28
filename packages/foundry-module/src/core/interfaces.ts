/**
 * Service Interfaces for Dependency Injection
 * Defines contracts for all injectable services
 */

import type { IDisposable } from './Container.js';

/**
 * Bridge configuration interface
 * Matches the actual BridgeConfig from socket-bridge.ts
 */
export interface BridgeConfig {
  enabled: boolean;
  serverHost: string;
  serverPort: number;
  namespace: string;
  reconnectAttempts: number;
  reconnectDelay: number;
  connectionTimeout: number;
  debugLogging: boolean;
  connectionType?: 'auto' | 'webrtc' | 'websocket';
}

/**
 * Settings Service Interface
 * Manages module settings and configuration
 */
export interface ISettingsService extends IDisposable {
  registerSettings(): void;
  getSetting(key: string): any;
  setSetting(key: string, value: any): Promise<any>;
  getAllSettings(): Record<string, any>;
  validateSettings(): { valid: boolean; errors: string[] };
  getBridgeConfig(): BridgeConfig;
  updateConnectionStatusDisplay(connected: boolean, toolCount: number): void;
  getWritePermissions(): {
    allowWriteOperations: boolean;
    maxActorsPerRequest: number;
  };
  isWriteOperationAllowed(operation?: string): boolean;
  migrateSettings(fromVersion: string, toVersion: string): void;
  resetToDefaults(): Promise<void>;
}

/**
 * Actor Service Interface
 * Handles actor-related operations
 */
export interface IActorService extends IDisposable {
  getCharacterInfo(identifier: string): Promise<any>;
  listActors(): Promise<Array<{ id: string; name: string; type: string; img?: string }>>;
  findActor(identifier: string): Promise<{ id: string; name: string; type: string; img?: string } | null>;
  getPartyCharacters(): Promise<Array<{ id: string; name: string; type: string; img?: string }>>;
  getFriendlyNPCs(): Promise<Array<{ id: string; name: string; type: string; img?: string }>>;
}

/**
 * Data Access Service Interface
 * Handles all Foundry data operations
 */
export interface IDataAccessService extends IDisposable {
  // Core validation
  validateFoundryState(): void;

  // Creature index operations
  rebuildEnhancedCreatureIndex(): Promise<{
    success: boolean;
    totalCreatures: number;
    message: string;
  }>;
  getEnhancedCreatureIndex(): Promise<any[]>;
  listCreaturesByCriteria(criteria: {
    challengeRating?: number | { min?: number; max?: number };
    creatureType?: string;
    size?: string;
    hasSpells?: boolean;
    hasLegendaryActions?: boolean;
    limit?: number;
  }): Promise<{ creatures: any[]; searchSummary: any }>;

  // Character operations (delegated to ActorService)
  getCharacterInfo(identifier: string): Promise<any>;
  getPartyCharacters(): Promise<Array<{ id: string; name: string }>>;
  getFriendlyNPCs(): Promise<Array<{ id: string; name: string }>>;

  // Actor operations (delegated to ActorService)
  listActors(): Promise<Array<{ id: string; name: string; type: string; img?: string }>>;
  findActor(data: { identifier: string }): Promise<{ id: string; name: string } | null>;
  createActorFromCompendium(request: any): Promise<any>;
  createActorFromCompendiumEntry(request: {
    packId: string;
    itemId: string;
    customNames: string[];
    quantity?: number;
    addToScene?: boolean;
    placement?: {
      type: 'random' | 'grid' | 'center' | 'coordinates';
      coordinates?: { x: number; y: number }[];
    };
  }): Promise<any>;
  setActorOwnership(data: { actorId: string; userId: string; permission: number }): Promise<{ success: boolean; message: string; error?: string }>;
  getActorOwnership(data: { actorIdentifier?: string; playerIdentifier?: string }): Promise<any>;

  // Compendium operations
  searchCompendium(query: string, packType?: string, filters?: any): Promise<any[]>;
  getAvailablePacks(): Promise<any>;
  getCompendiumDocumentFull(packId: string, documentId: string): Promise<any>;

  // Scene operations
  getActiveScene(): Promise<any>;
  listScenes(options?: { filter?: string; include_active_only?: boolean }): Promise<any[]>;
  switchScene(options: { scene_identifier: string; optimize_view?: boolean }): Promise<any>;
  addActorsToScene(placement: any, transactionId?: string): Promise<any>;

  // Token operations
  moveToken(tokenId: string, x: number, y: number, animate?: boolean): Promise<any>;
  updateToken(tokenId: string, updates: any): Promise<any>;
  deleteTokens(tokenIds: string[]): Promise<any>;
  getTokenDetails(tokenId: string): Promise<any>;
  toggleTokenCondition(tokenId: string, conditionId: string, active?: boolean): Promise<any>;
  getAvailableConditions(): Promise<any>;

  // Journal operations
  createJournalEntry(request: { name: string; content: string; folderName?: string }): Promise<{ id: string; name: string }>;
  listJournals(): Promise<Array<{ id: string; name: string; type: string }>>;
  getJournalContent(journalId: string): Promise<{ content: string } | null>;
  updateJournalContent(request: { journalId: string; content: string }): Promise<{ success: boolean }>;

  // World and player operations
  getWorldInfo(): Promise<any>;
  getConnectedPlayers(): Promise<Array<{ id: string; name: string }>>;
  findPlayers(data: { identifier: string; allowPartialMatch?: boolean; includeCharacterOwners?: boolean }): Promise<Array<{ id: string; name: string }>>;

  // Roll operations
  requestPlayerRolls(data: {
    rollType: string;
    rollTarget: string;
    targetPlayer: string;
    isPublic: boolean;
    rollModifier: string;
    flavor: string;
  }): Promise<{ success: boolean; message: string; error?: string }>;
  attachRollButtonHandlers(html: any): void;
  saveRollState(buttonId: string, userId: string): Promise<void>;
  getRollState(buttonId: string): { rolled: boolean; rolledBy?: string; rolledByName?: string; timestamp?: number } | null;
  saveRollButtonMessageId(buttonId: string, messageId: string): void;
  getRollButtonMessageId(buttonId: string): string | null;
  getRollStateFromMessage(chatMessage: any, buttonId: string): any;
  updateRollButtonMessage(buttonId: string, userId: string, rollLabel: string): Promise<void>;
  requestRollStateSave(buttonId: string, userId: string): void;
  broadcastRollState(buttonId: string, rollState: any): void;
  cleanOldRollStates(): Promise<number>;

  // Permission validation
  validateWritePermissions(operation: 'createActor' | 'modifyScene'): Promise<{ allowed: boolean; reason?: string; requiresConfirmation?: boolean; warnings?: string[] }>;
}

/**
 * Query Handlers Interface
 * Handles MCP queries and routes them to appropriate services
 */
export interface IQueryHandlers extends IDisposable {
  dataAccess: IDataAccessService;
  registerHandlers(): void;
  unregisterHandlers(): void;
  getRegisteredMethods(): string[];
  executeQuery(method: string, data: unknown): Promise<unknown>;
}

/**
 * Socket Bridge Interface
 * Manages WebSocket/WebRTC connections
 */
export interface ISocketBridge {
  connect(): Promise<void>;
  disconnect(): void;
  isConnected(): boolean;
  getConnectionState(): string;
  getConnectionInfo(): {
    type: string;
    state: string;
    host?: string;
    port?: number;
  };
}

/**
 * Campaign Hooks Interface
 * Manages Foundry hooks for campaign features
 */
export interface ICampaignHooks extends IDisposable {
  register(): void;
  unregister(): void;
}

/**
 * ComfyUI Manager Interface
 * Manages ComfyUI integration for map generation
 */
export interface IComfyUIManager {
  checkStatus(): Promise<{
    status: string;
    message?: string;
    phase?: string;
  }>;
  startService(): Promise<{
    status: string;
    message?: string;
    phase?: string;
  }>;
  startServiceWithProgress(): Promise<{
    status: string;
    message?: string;
    phase?: string;
  }>;
  stopService(): Promise<{
    status: string;
    message?: string;
  }>;
  getServiceStatus(): string;
  generateMap(data: { prompt: string; size?: string; grid_size?: number }): Promise<any>;
  checkMapStatus(data: { job_id: string }): Promise<any>;
  cancelMapJob(data: { job_id: string }): Promise<any>;
}
