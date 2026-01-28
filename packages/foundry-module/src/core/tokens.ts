/**
 * Dependency Injection Tokens
 * Used to identify services in the DI container
 */
export const TOKENS = {
  // Core Services
  SettingsService: Symbol('SettingsService'),
  DataAccessService: Symbol('DataAccessService'),
  QueryHandlers: Symbol('QueryHandlers'),
  SocketBridge: Symbol('SocketBridge'),
  CampaignHooks: Symbol('CampaignHooks'),
  ComfyUIManager: Symbol('ComfyUIManager'),

  // Extracted Services (Phase 2 & 3)
  ActorService: Symbol('ActorService'),
  PermissionService: Symbol('PermissionService'),
  CreatureIndexService: Symbol('CreatureIndexService'),
  JournalService: Symbol('JournalService'),
} as const;

export type TokenType = typeof TOKENS;
export type TokenKey = keyof TokenType;

