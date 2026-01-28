/**
 * Query Registry
 * Centralized registry for MCP query handlers with metadata support
 * Replaces global CONFIG.queries pollution with encapsulated storage
 *
 * @module QueryRegistry
 */

import { MODULE_ID } from '../constants.js';
import { Logger } from '../logger.js';
import type { QueryMetadata } from './QueryMetadata.js';

/**
 * Query handler function signature
 * All handlers must accept unknown data and return a Promise
 */
export type QueryHandler = (data: unknown) => Promise<unknown>;

/**
 * Registry entry containing handler and optional metadata
 */
export interface QueryRegistryEntry {
  handler: QueryHandler;
  metadata?: QueryMetadata;
}

/**
 * Query Registry Interface
 * Defines the contract for query handler registration and execution
 */
export interface IQueryRegistry {
  register(method: string, handler: QueryHandler, metadata?: QueryMetadata): void;
  unregister(method: string): void;
  unregisterAll(): void;
  getHandler(method: string): QueryHandler | undefined;
  hasHandler(method: string): boolean;
  getRegisteredMethods(): string[];
  getMetadata(method: string): QueryMetadata | undefined;
  getQueriesByCategory(category: string): string[];
  executeQuery(method: string, data: unknown): Promise<unknown>;
}

/**
 * Query Registry Implementation
 * Manages registration and execution of MCP query handlers
 *
 * Key Features:
 * - Automatic method prefixing (e.g., "get-character-info" → "foundry-mcp-bridge.get-character-info")
 * - Metadata support for categorization and risk levels
 * - Type-safe handler storage
 * - Comprehensive logging
 */
export class QueryRegistry implements IQueryRegistry {
  private handlers: Map<string, QueryRegistryEntry> = new Map();
  private readonly modulePrefix: string;

  constructor(modulePrefix: string = MODULE_ID) {
    this.modulePrefix = modulePrefix;
  }

  register(method: string, handler: QueryHandler, metadata?: QueryMetadata): void {
    const fullKey = this.getFullKey(method);

    if (this.handlers.has(fullKey)) {
      Logger.warn(`Query handler already registered: ${fullKey}. Overwriting.`);
    }

    this.handlers.set(fullKey, { handler, metadata });

    const metaInfo = metadata ? ` [${metadata.category}/${metadata.riskLevel}]` : '';
    Logger.debug(`Registered query handler: ${fullKey}${metaInfo}`);
  }

  unregister(method: string): void {
    const fullKey = this.getFullKey(method);
    
    if (this.handlers.delete(fullKey)) {
      Logger.debug(`Unregistered query handler: ${fullKey}`);
    } else {
      Logger.warn(`Attempted to unregister non-existent handler: ${fullKey}`);
    }
  }

  unregisterAll(): void {
    const count = this.handlers.size;
    this.handlers.clear();
    Logger.debug(`Unregistered all ${count} query handlers`);
  }

  getHandler(method: string): QueryHandler | undefined {
    const fullKey = this.getFullKey(method);
    const entry = this.handlers.get(fullKey);
    return entry?.handler;
  }

  hasHandler(method: string): boolean {
    const fullKey = this.getFullKey(method);
    return this.handlers.has(fullKey);
  }

  /**
   * Get all registered method names (without module prefix)
   * @returns Array of method names
   */
  getRegisteredMethods(): string[] {
    return Array.from(this.handlers.keys())
      .filter(key => key.startsWith(this.modulePrefix))
      .map(key => key.replace(`${this.modulePrefix}.`, ''));
  }

  /**
   * Execute a registered query handler
   * Automatically handles logging and error propagation
   *
   * @param method - Query method name (with or without prefix)
   * @param data - Query data payload
   * @returns Promise resolving to query result
   * @throws Error if handler not found or execution fails
   */
  async executeQuery(method: string, data: unknown): Promise<unknown> {
    const fullKey = this.getFullKey(method);
    const entry = this.handlers.get(fullKey);

    if (!entry) {
      throw new Error(`Query handler not found: ${fullKey}`);
    }

    try {
      Logger.debug(`Executing query: ${fullKey}`);
      const result = await entry.handler(data);
      Logger.debug(`Query completed: ${fullKey}`);
      return result;
    } catch (error) {
      Logger.error(`Query failed: ${fullKey}`, error);
      throw error;
    }
  }

  /**
   * Get metadata for a registered query
   * @param method - Query method name
   * @returns Query metadata or undefined if not found
   */
  getMetadata(method: string): QueryMetadata | undefined {
    const fullKey = this.getFullKey(method);
    const entry = this.handlers.get(fullKey);
    return entry?.metadata;
  }

  /**
   * Get all queries in a specific category
   * Useful for filtering queries by type (e.g., all 'write' operations)
   *
   * @param category - Category to filter by
   * @returns Array of method names in the category
   */
  getQueriesByCategory(category: string): string[] {
    const queries: string[] = [];

    for (const [key, entry] of this.handlers.entries()) {
      if (entry.metadata?.category === category && key.startsWith(this.modulePrefix)) {
        queries.push(key.replace(`${this.modulePrefix}.`, ''));
      }
    }

    return queries;
  }

  /**
   * Convert method name to fully-qualified key with module prefix
   * Handles both prefixed and unprefixed method names
   *
   * @private
   * @param method - Method name (e.g., "get-character-info")
   * @returns Fully-qualified key (e.g., "foundry-mcp-bridge.get-character-info")
   */
  private getFullKey(method: string): string {
    // If already prefixed, return as-is
    if (method.startsWith(this.modulePrefix)) {
      return method;
    }
    // Otherwise, add prefix
    return `${this.modulePrefix}.${method}`;
  }
}

