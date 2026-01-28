export interface BridgeStatus {
  initialized: boolean;
  enabled: boolean;
  connected: boolean;
  connectionState: string;
  connectionInfo?: {
    type: string;
    state: string;
    host?: string;
    port?: number;
  };
  settings: Record<string, unknown>;
  registeredMethods: string[];
  lastConnectionState: string;
  lastActivity: string;
  heartbeatActive: boolean;
}

