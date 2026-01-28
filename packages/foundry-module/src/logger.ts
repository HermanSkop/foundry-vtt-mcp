/**
 * Unified Logger for Foundry MCP Bridge
 * Combines styled output with log level filtering
 */

import { MODULE_ID } from './constants.js';
import type { LogLevel } from './types/config.js';

// Re-export LogLevel for consumers
export type { LogLevel };

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  silent: 4
};

// Color scheme for styled console output
const styles = {
  header: 'background: #2563eb; color: white; padding: 2px 6px; border-radius: 3px; font-weight: bold;',
  info: 'color: #3b82f6; font-weight: bold;',
  success: 'color: #10b981; font-weight: bold;',
  warning: 'color: #f59e0b; font-weight: bold;',
  error: 'color: #ef4444; font-weight: bold;',
  debug: 'color: #6b7280;',
  value: 'color: #8b5cf6; font-weight: bold;',
};

/**
 * Unified Logger with styled output and level filtering
 * Use static methods for global logging, or create instances for component-specific logging
 */
export class Logger {
  private static level: LogLevel = 'info';
  private readonly prefix: string;
  private instanceLevel: LogLevel;

  constructor(component?: string, level?: LogLevel) {
    this.prefix = component ? `${MODULE_ID}:${component}` : MODULE_ID;
    this.instanceLevel = level ?? Logger.level;
  }

  // Static level management
  static setLevel(level: LogLevel): void {
    Logger.level = level;
  }

  static getLevel(): LogLevel {
    return Logger.level;
  }

  private static shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[Logger.level];
  }

  // Instance level management
  setLevel(level: LogLevel): void {
    this.instanceLevel = level;
  }

  private shouldLogInstance(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.instanceLevel];
  }

  // Static methods (global logger)
  static log(message: string, ...args: any[]): void {
    if (Logger.shouldLog('info')) {
      console.log(`%c${MODULE_ID}%c ${message}`, styles.header, styles.info, ...args);
    }
  }

  static success(message: string, ...args: any[]): void {
    if (Logger.shouldLog('info')) {
      console.log(`%c${MODULE_ID}%c ✓ ${message}`, styles.header, styles.success, ...args);
    }
  }

  static warn(message: string, ...args: any[]): void {
    if (Logger.shouldLog('warn')) {
      console.warn(`%c${MODULE_ID}%c ⚠ ${message}`, styles.header, styles.warning, ...args);
    }
  }

  static error(message: string, ...args: any[]): void {
    if (Logger.shouldLog('error')) {
      console.error(`%c${MODULE_ID}%c ✗ ${message}`, styles.header, styles.error, ...args);
    }
  }

  static debug(message: string, ...args: any[]): void {
    if (Logger.shouldLog('debug')) {
      console.log(`%c${MODULE_ID}%c ${message}`, styles.header, styles.debug, ...args);
    }
  }

  static group(title: string, collapsed = false): void {
    if (Logger.shouldLog('info')) {
      if (collapsed) {
        console.groupCollapsed(`%c${MODULE_ID}%c ${title}`, styles.header, styles.info);
      } else {
        console.group(`%c${MODULE_ID}%c ${title}`, styles.header, styles.info);
      }
    }
  }

  static groupEnd(): void {
    console.groupEnd();
  }

  static value(label: string, value: any): void {
    if (Logger.shouldLog('info')) {
      console.log(`%c${MODULE_ID}%c ${label}:`, styles.header, styles.value, value);
    }
  }

  // Instance methods (component-specific logger)
  log(message: string, ...args: any[]): void {
    if (this.shouldLogInstance('info')) {
      console.log(`%c${this.prefix}%c ${message}`, styles.header, styles.info, ...args);
    }
  }

  info(message: string, ...args: any[]): void {
    this.log(message, ...args);
  }

  warn(message: string, ...args: any[]): void {
    if (this.shouldLogInstance('warn')) {
      console.warn(`%c${this.prefix}%c ⚠ ${message}`, styles.header, styles.warning, ...args);
    }
  }

  error(message: string, ...args: any[]): void {
    if (this.shouldLogInstance('error')) {
      console.error(`%c${this.prefix}%c ✗ ${message}`, styles.header, styles.error, ...args);
    }
  }

  debug(message: string, ...args: any[]): void {
    if (this.shouldLogInstance('debug')) {
      console.log(`%c${this.prefix}%c ${message}`, styles.header, styles.debug, ...args);
    }
  }

  createChild(subComponent: string): Logger {
    return new Logger(`${this.prefix}:${subComponent}`, this.instanceLevel);
  }
}
