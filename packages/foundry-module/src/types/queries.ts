/**
 * Type definitions for the Query System
 * Replaces 'any' types with proper TypeScript interfaces
 */

/**
 * Base query request/response types
 */
export interface QueryRequest<T = unknown> {
  method: string;
  data: T;
  id?: string;
}

export interface QueryResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Socket message types
 */
export interface MCPQueryMessage {
  type: 'mcp-query';
  id?: string;
  data: {
    method: string;
    data?: unknown;
  };
}

export interface MCPResponseMessage {
  type: 'mcp-response';
  id?: string;
  data: QueryResponse;
}

export interface PingMessage {
  type: 'ping';
  id?: string;
}

export interface PongMessage {
  type: 'pong';
  id?: string;
  data: {
    timestamp: number;
    status: string;
  };
}

export interface JobCompletedMessage {
  type: 'job-completed';
  data: {
    jobId: string;
    success: boolean;
    result?: unknown;
    error?: string;
  };
}

export interface MapGenerationProgressMessage {
  type: 'map-generation-progress';
  data: {
    progress: number;
    status?: string;
    queueInfo?: {
      currentStep?: number;
      totalSteps?: number;
      estimatedTimeRemaining?: number;
    };
  };
}

export type SocketMessage =
  | MCPQueryMessage
  | MCPResponseMessage
  | PingMessage
  | PongMessage
  | JobCompletedMessage
  | MapGenerationProgressMessage;

/**
 * Character/Actor query types
 */
export interface GetCharacterInfoRequest {
  characterName?: string;
  characterId?: string;
}

export interface ListActorsRequest {
  type?: string;
}

export interface FindActorRequest {
  identifier: string;
}

/**
 * Compendium search query types
 */
export interface SearchCompendiumRequest {
  query: string;
  packTypes?: string[];
  limit?: number;
}

export interface ListCreaturesByCriteriaRequest {
  challengeRating?: number;
  minCR?: number;
  maxCR?: number;
  creatureType?: string;
  hasSpells?: boolean;
  hasLegendaryActions?: boolean;
}

export interface GetAvailablePacksRequest {
  type?: string;
}

/**
 * Scene query types
 */
export interface SwitchSceneRequest {
  sceneId: string;
}

/**
 * Actor creation query types
 */
export interface CreateActorFromCompendiumRequest {
  creatureType: string;
  quantity?: number;
  customNames?: string[];
  placement?: 'random' | 'grid' | 'center';
  packId?: string;
  actorId?: string;
  folderId?: string;
}

export interface GetCompendiumDocumentFullRequest {
  packId: string;
  documentId: string;
}

export interface AddActorsToSceneRequest {
  actorIds: string[];
  sceneId?: string;
  x?: number;
  y?: number;
  hidden?: boolean;
}

/**
 * Journal query types
 */
export interface CreateJournalEntryRequest {
  name: string;
  content: string;
  folderName?: string;
  img?: string;
}

export interface ListJournalsRequest {
  folderId?: string;
}

export interface GetJournalContentRequest {
  journalId: string;
}

export interface UpdateJournalContentRequest {
  journalId: string;
  content: string;
  pageId?: string;
}

/**
 * Roll request query types
 */
export interface RequestPlayerRollsRequest {
  label: string;
  actorIds: string[];
  rollType: string;
  dc?: number;
  formula?: string;
}

/**
 * Campaign management query types
 */
export interface UpdateCampaignProgressRequest {
  sessionNumber?: number;
  sessionNotes?: string;
  questUpdates?: Array<{
    questId: string;
    status: 'active' | 'completed' | 'failed';
    notes?: string;
  }>;
}

/**
 * Actor ownership query types
 */
export interface SetActorOwnershipRequest {
  actorId: string;
  userId: string;
  level: number;
}

export interface GetActorOwnershipRequest {
  actorId: string;
}

/**
 * Token manipulation query types
 */
export interface MoveTokenRequest {
  tokenId: string;
  x: number;
  y: number;
  animate?: boolean;
}

export interface UpdateTokenRequest {
  tokenId: string;
  updates: {
    x?: number;
    y?: number;
    rotation?: number;
    hidden?: boolean;
    elevation?: number;
    disposition?: number;
    name?: string;
    img?: string;
    scale?: number;
    alpha?: number;
    tint?: string;
  };
}

export interface DeleteTokensRequest {
  tokenIds: string[];
}

export interface GetTokenDetailsRequest {
  tokenId: string;
}

export interface ToggleTokenConditionRequest {
  tokenId: string;
  conditionId: string;
  active: boolean;
}

/**
 * Map generation query types
 */
export interface GenerateMapRequest {
  prompt: string;
  width?: number;
  height?: number;
  style?: string;
  seed?: number;
}

export interface CheckMapStatusRequest {
  jobId: string;
}

export interface CancelMapJobRequest {
  jobId: string;
}

export interface UploadGeneratedMapRequest {
  jobId: string;
  sceneName?: string;
  gridSize?: number;
}

/**
 * Response types for specific queries
 */
export interface CharacterInfo {
  id: string;
  name: string;
  type: string;
  img?: string;
  system: Record<string, unknown>;
  items: CharacterItem[];
  effects: CharacterEffect[];
  actions?: PF2eAction[];
  itemVariants?: ItemVariant[];
  itemToggles?: ItemToggle[];
}

export interface CharacterItem {
  id: string;
  name: string;
  type: string;
  img?: string;
  system: Record<string, unknown>;
}

export interface CharacterEffect {
  id: string;
  name: string;
  icon?: string;
  disabled: boolean;
  duration?: {
    type: string;
    duration?: number;
    remaining?: number;
  };
}

export interface PF2eAction {
  id: string;
  name: string;
  type: 'strike' | 'spell' | 'skill' | 'other';
  actionCost: number;
  traits: string[];
  description?: string;
}

export interface ItemVariant {
  id: string;
  name: string;
  selected: boolean;
  options: Record<string, unknown>;
}

export interface ItemToggle {
  id: string;
  name: string;
  enabled: boolean;
  domain?: string;
  option?: string;
}

export interface CompendiumSearchResult {
  id: string;
  name: string;
  type: string;
  img?: string;
  pack: string;
  packLabel: string;
  system?: Record<string, unknown>;
  summary?: string;
  hasImage?: boolean;
  description?: string;
}

export interface ActorSummary {
  id: string;
  name: string;
  type: string;
  img?: string;
  folder?: string;
  ownership?: Record<string, number>;
}

export interface SceneInfo {
  id: string;
  name: string;
  active: boolean;
  img?: string;
  width: number;
  height: number;
  gridSize: number;
  tokens: TokenInfo[];
}

export interface TokenInfo {
  id: string;
  name: string;
  actorId?: string;
  x: number;
  y: number;
  elevation: number;
  hidden: boolean;
  disposition: number;
  img?: string;
}

export interface WorldInfo {
  id: string;
  title: string;
  system: string;
  coreVersion: string;
  systemVersion: string;
  description?: string;
}

export interface PingResponse {
  status: 'ok';
  timestamp: number;
  module: string;
  foundryVersion: string;
  worldId?: string;
  userId?: string;
}

export interface PermissionValidationResult {
  allowed: boolean;
  reason?: string;
  requiresConfirmation?: boolean;
  warnings?: string[];
}

export interface PlayerInfo {
  id: string;
  name: string;
  active: boolean;
  role: number;
  character?: string;
}

export interface ConditionInfo {
  id: string;
  name: string;
  icon?: string;
  description?: string;
}

export interface MapGenerationStatus {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress?: number;
  imageUrl?: string;
  error?: string;
}
