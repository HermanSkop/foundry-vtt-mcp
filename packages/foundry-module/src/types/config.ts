export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'silent';

export interface ModuleConfig {
  bridgeUrl: string;
  logLevel: LogLevel;
  autoConnect: boolean;
  reconnectMaxAttempts: number;
  reconnectInitialDelay: number;
  reconnectMaxDelay: number;
  heartbeatInterval: number;
  heartbeatTimeout: number;
  requestTimeout: number;
}

export type ConfigKey = keyof ModuleConfig;

export const DEFAULT_CONFIG: ModuleConfig = {
  bridgeUrl: 'ws://localhost:3000',
  logLevel: 'info',
  autoConnect: true,
  reconnectMaxAttempts: 10,
  reconnectInitialDelay: 1000,
  reconnectMaxDelay: 30000,
  heartbeatInterval: 30000,
  heartbeatTimeout: 5000,
  requestTimeout: 30000
};

