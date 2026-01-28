import type { ConfigKey, LogLevel, ModuleConfig } from '@/types/config.js';
import { DEFAULT_CONFIG } from '@/types/config.js';
import { TypedEventEmitter } from '@/utils/EventEmitter.js';
import { MODULE_ID } from '../constants.js';

type ConfigChangeEvents = {
  [K in ConfigKey]: [ModuleConfig[K]];
};

export class ConfigManager extends TypedEventEmitter<ConfigChangeEvents> {
  private config: ModuleConfig = { ...DEFAULT_CONFIG };
  private initialized = false;

  registerSettings(): void {
    game.settings.register(MODULE_ID, 'bridgeUrl', {
      name: 'Bridge WebSocket URL',
      hint: 'WebSocket URL for the AI Bridge server (e.g., ws://localhost:3000)',
      scope: 'world',
      config: true,
      type: String,
      default: DEFAULT_CONFIG.bridgeUrl,
      onChange: (value: unknown) => {
        this.config.bridgeUrl = value as string;
        this.emit('bridgeUrl', value as string);
      }
    });

    game.settings.register(MODULE_ID, 'logLevel', {
      name: 'Log Level',
      hint: 'Logging verbosity level',
      scope: 'world',
      config: true,
      type: String,
      default: DEFAULT_CONFIG.logLevel,
      choices: {
        debug: 'Debug',
        info: 'Info',
        warn: 'Warning',
        error: 'Error',
        silent: 'Silent'
      },
      onChange: (value: unknown) => {
        this.config.logLevel = value as LogLevel;
        this.emit('logLevel', value as LogLevel);
      }
    });

    game.settings.register(MODULE_ID, 'autoConnect', {
      name: 'Auto-Connect on Ready',
      hint: 'Automatically connect to the Bridge when Foundry is ready',
      scope: 'world',
      config: true,
      type: Boolean,
      default: DEFAULT_CONFIG.autoConnect,
      onChange: (value: unknown) => {
        this.config.autoConnect = value as boolean;
        this.emit('autoConnect', value as boolean);
      }
    });
  }

  loadFromSettings(): void {
    try {
      this.config.bridgeUrl = game.settings.get(MODULE_ID, 'bridgeUrl') as string;
      this.config.logLevel = game.settings.get(MODULE_ID, 'logLevel') as LogLevel;
      this.config.autoConnect = game.settings.get(MODULE_ID, 'autoConnect') as boolean;
    } catch {
      console.warn(`${MODULE_ID} | Failed to load some settings, using defaults`);
    }
    this.initialized = true;
  }

  get<K extends ConfigKey>(key: K): ModuleConfig[K] {
    return this.config[key];
  }

  async set<K extends ConfigKey>(key: K, value: ModuleConfig[K]): Promise<void> {
    const settingKeys: ConfigKey[] = ['bridgeUrl', 'logLevel', 'autoConnect'];
    if (settingKeys.includes(key)) {
      await game.settings.set(MODULE_ID, key, value);
    }
    this.config[key] = value;
    // TypeScript has trouble with mapped type constraints in generic methods
    (this as TypedEventEmitter<Record<string, [unknown]>>).emit(key, value);
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getAll(): Readonly<ModuleConfig> {
    return { ...this.config };
  }
}

