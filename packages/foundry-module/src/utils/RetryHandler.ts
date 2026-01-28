/**
 * Retry Handler Utility
 * Provides exponential backoff retry logic for transient failures
 *
 * @module RetryHandler
 */

import { Logger } from '../logger.js';

/**
 * Configuration options for retry behavior
 */
export interface RetryOptions {
  /** Maximum number of retry attempts (default: 3) */
  maxAttempts?: number;
  /** Initial delay between retries in milliseconds (default: 1000) */
  delayMs?: number;
  /** Multiplier for exponential backoff (default: 2) */
  backoffMultiplier?: number;
  /** Maximum delay between retries in milliseconds (default: 10000) */
  maxDelayMs?: number;
  /** Array of error message patterns that should trigger retry. Empty array retries all errors */
  retryableErrors?: string[];
  /** Callback invoked before each retry attempt */
  onRetry?: (attempt: number, error: Error) => void;
}

/**
 * Retry Handler
 * Handles automatic retry with exponential backoff for failed operations
 */
export class RetryHandler {
  private static readonly DEFAULT_MAX_ATTEMPTS = 3;
  private static readonly DEFAULT_DELAY_MS = 1000;
  private static readonly DEFAULT_BACKOFF_MULTIPLIER = 2;
  private static readonly DEFAULT_MAX_DELAY_MS = 10000;

  /**
   * Execute an async operation with automatic retry on failure
   * Uses exponential backoff strategy to handle transient failures
   *
   * @template T - Return type of the operation
   * @param operation - Async function to execute
   * @param operationName - Human-readable name for logging
   * @param options - Retry configuration options
   * @returns Promise resolving to operation result
   * @throws Last error if all retry attempts fail
   *
   * @example
   * ```typescript
   * const result = await RetryHandler.withRetry(
   *   async () => await fetchData(),
   *   'fetchData',
   *   { maxAttempts: 3, delayMs: 1000, retryableErrors: ['timeout', 'network'] }
   * );
   * ```
   */
  static async withRetry<T>(
    operation: () => Promise<T>,
    operationName: string,
    options: RetryOptions = {}
  ): Promise<T> {
    const {
      maxAttempts = this.DEFAULT_MAX_ATTEMPTS,
      delayMs = this.DEFAULT_DELAY_MS,
      backoffMultiplier = this.DEFAULT_BACKOFF_MULTIPLIER,
      maxDelayMs = this.DEFAULT_MAX_DELAY_MS,
      retryableErrors = [],
      onRetry
    } = options;

    let lastError: Error | undefined;
    let currentDelay = delayMs;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        const isRetryable = retryableErrors.length === 0 || 
          retryableErrors.some(pattern => lastError!.message.includes(pattern));

        if (!isRetryable || attempt >= maxAttempts) {
          Logger.error(`${operationName} failed after ${attempt} attempt(s)`, lastError);
          throw lastError;
        }

        Logger.warn(`${operationName} failed (attempt ${attempt}/${maxAttempts}), retrying in ${currentDelay}ms...`, lastError);

        if (onRetry) {
          onRetry(attempt, lastError);
        }

        await this.delay(currentDelay);

        currentDelay = Math.min(currentDelay * backoffMultiplier, maxDelayMs);
      }
    }

    throw lastError || new Error(`${operationName} failed after ${maxAttempts} attempts`);
  }

  /**
   * Delay execution for specified milliseconds
   * @private
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Execute an async operation with timeout protection
   *
   * @template T - Return type of the operation
   * @param operation - Async function to execute
   * @param timeoutMs - Timeout in milliseconds
   * @param operationName - Human-readable name for error messages
   * @returns Promise resolving to operation result
   * @throws Error if operation exceeds timeout
   *
   * @example
   * ```typescript
   * const result = await RetryHandler.withTimeout(
   *   async () => await slowOperation(),
   *   5000,
   *   'slowOperation'
   * );
   * ```
   */
  static async withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number,
    operationName: string
  ): Promise<T> {
    return Promise.race([
      operation(),
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error(`${operationName} timed out after ${timeoutMs}ms`)), timeoutMs)
      )
    ]);
  }

  /**
   * Execute an async operation with both retry and timeout protection
   * Combines exponential backoff retry with per-attempt timeout
   *
   * @template T - Return type of the operation
   * @param operation - Async function to execute
   * @param operationName - Human-readable name for logging
   * @param retryOptions - Retry configuration options
   * @param timeoutMs - Timeout per attempt in milliseconds (default: 30000)
   * @returns Promise resolving to operation result
   * @throws Last error if all retry attempts fail or timeout
   *
   * @example
   * ```typescript
   * const result = await RetryHandler.withRetryAndTimeout(
   *   async () => await criticalOperation(),
   *   'criticalOperation',
   *   { maxAttempts: 3, delayMs: 2000 },
   *   10000
   * );
   * ```
   */
  static async withRetryAndTimeout<T>(
    operation: () => Promise<T>,
    operationName: string,
    retryOptions: RetryOptions = {},
    timeoutMs: number = 30000
  ): Promise<T> {
    return this.withRetry(
      () => this.withTimeout(operation, timeoutMs, operationName),
      operationName,
      retryOptions
    );
  }
}

