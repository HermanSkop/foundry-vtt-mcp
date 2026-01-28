// Constants for Foundry MCP Bridge Module

/**
 * Module constants
 */
export const MODULE_ID = 'foundry-mcp-bridge';
export const MODULE_TITLE = 'dm-ai-module';

/**
 * Socket event names
 */
export const SOCKET_EVENTS = {
  MCP_QUERY: 'mcp-query',
  MCP_RESPONSE: 'mcp-response',
  BRIDGE_STATUS: 'bridge-status',
  PING: 'ping',
  PONG: 'pong',
} as const;

/**
 * Default configuration values
 */
export const DEFAULT_CONFIG = {
  MCP_HOST: 'localhost',
  MCP_PORT: 31415,
  CONNECTION_TIMEOUT: 10,
  RECONNECT_ATTEMPTS: 5,
  RECONNECT_DELAY: 1000,
  LOG_LEVEL: 'info',
} as const;

/**
 * Connection states
 */
export const CONNECTION_STATES = {
  DISCONNECTED: 'disconnected',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  RECONNECTING: 'reconnecting',
} as const;

/**
 * Token dispositions
 */
export const TOKEN_DISPOSITIONS = {
  HOSTILE: -1,
  NEUTRAL: 0,
  FRIENDLY: 1,
} as const;

/**
 * Error messages
 */
export const ERROR_MESSAGES = {
  NOT_INITIALIZED: 'Data provider not initialized',
  NOT_CONNECTED: 'Not connected to Foundry VTT',
  CHARACTER_NOT_FOUND: 'Character not found',
  SCENE_NOT_FOUND: 'Scene not found',
  ACCESS_DENIED: 'Access denied - feature is disabled',
  QUERY_TIMEOUT: 'Query timeout',
  UNKNOWN_METHOD: 'Unknown method',
  BRIDGE_NOT_RUNNING: 'MCP Bridge is not running',
} as const;

/**
 * Network ports used by the module
 */
export const PORTS = {
  /** Main MCP server WebSocket/WebRTC port */
  MCP_SERVER: 31415,

  /** WebRTC signaling port (HTTP POST for offer/answer exchange) */
  WEBRTC_SIGNALING: 31416,

  /** ComfyUI service port (AI map generation) */
  COMFYUI_SERVICE: 31411,
} as const;

/**
 * Timeout values in milliseconds
 */
export const TIMEOUTS = {
  /** WebSocket/WebRTC connection timeout */
  CONNECTION: 10_000,

  /** Query execution timeout */
  QUERY: 30_000,

  /** Heartbeat response timeout */
  HEARTBEAT: 5_000,

  /** ComfyUI startup timeout (90 seconds) */
  COMFYUI_STARTUP: 90_000,

  /** Delay for journal render stabilization */
  JOURNAL_RENDER_DELAY: 50,
} as const;

/**
 * Interval values in milliseconds
 */
export const INTERVALS = {
  /** ComfyUI status check interval (5 seconds) */
  COMFYUI_STATUS_CHECK: 5_000,

  /** Default heartbeat interval (30 seconds) */
  HEARTBEAT: 30_000,

  /** Initial reconnection delay */
  RECONNECT_DELAY: 1_000,

  /** Maximum reconnection delay (exponential backoff cap) */
  RECONNECT_MAX_DELAY: 30_000,
} as const;

/**
 * Limits and thresholds
 */
export const LIMITS = {
  /** Maximum search results per compendium pack */
  MAX_SEARCH_RESULTS_PER_PACK: 100,

  /** Maximum total search results across all packs */
  MAX_TOTAL_SEARCH_RESULTS: 100,

  /** Maximum audit log entries to keep */
  MAX_AUDIT_LOG_ENTRIES: 100,

  /** Maximum transaction history entries */
  MAX_TRANSACTION_HISTORY: 50,

  /** Minimum Foundry ID length for ID-based lookups */
  FOUNDRY_ID_MIN_LENGTH: 16,

  /** Maximum ComfyUI startup attempts (24 attempts × 5s = 2 minutes) */
  COMFYUI_MAX_STARTUP_ATTEMPTS: 24,

  /** Bulk operation confirmation threshold */
  BULK_OPERATION_CONFIRM_THRESHOLD: 3,
} as const;

/**
 * Foundry VTT permission levels
 * @see https://foundryvtt.com/api/v13/modules/foundry.CONST.html#DOCUMENT_OWNERSHIP_LEVELS
 */
export const PERMISSION_LEVELS = {
  /** No permission */
  NONE: 0,

  /** Limited view permission */
  LIMITED: 1,

  /** Observer permission (can view) */
  OBSERVER: 2,

  /** Owner permission (can edit) */
  OWNER: 3,
} as const;

/**
 * WebRTC configuration
 */
export const WEBRTC_CONFIG = {
  /** Default STUN servers (empty for localhost) */
  DEFAULT_STUN_SERVERS: [] as string[],

  /** Data channel configuration */
  DATA_CHANNEL: {
    /** Channel name */
    NAME: 'foundry-mcp',

    /** Ordered delivery */
    ORDERED: true,

    /** Maximum retransmit attempts */
    MAX_RETRANSMITS: 10,
  },
} as const;