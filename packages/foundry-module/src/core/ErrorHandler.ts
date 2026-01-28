/**
 * Centralized Error Handler
 * Provides consistent error logging, user notification, and error context tracking
 */

import { MODULE_ID } from '../constants.js';
import { Logger } from '../logger.js';
import type { BaseError, ErrorPayload } from '../types/errors.js';

/**
 * Error handling options
 */
export interface ErrorHandlingOptions {
  notify?: boolean;
  severity?: 'error' | 'warn' | 'info';
  rethrow?: boolean;
  context?: Record<string, unknown>;
  userMessage?: string;
}

/**
 * Error Handler Service
 * Centralized error handling with consistent logging and user notifications
 */
export class ErrorHandler {
  private logger: Logger;

  constructor(logger?: Logger) {
    this.logger = logger || new Logger('ErrorHandler');
  }

  /**
   * Handle error with consistent logging and user notification
   *
   * @param error - The error to handle
   * @param operation - Description of the operation that failed
   * @param options - Error handling options
   * @returns Error payload for structured error information
   */
  handle(
    error: unknown,
    operation: string,
    options: ErrorHandlingOptions = {}
  ): ErrorPayload {
    const {
      notify = true,
      severity = 'error',
      rethrow = false,
      context,
      userMessage
    } = options;

    const errorPayload = this.toErrorPayload(error, operation, context);

    this.logError(errorPayload, severity, operation);

    if (notify) {
      this.notifyUser(errorPayload, severity, userMessage);
    }

    if (rethrow) {
      throw error;
    }

    return errorPayload;
  }

  /**
   * Convert unknown error to structured ErrorPayload
   *
   * @param error - The error to convert
   * @param operation - Operation context
   * @param context - Additional context
   * @returns Structured error payload
   */
  private toErrorPayload(
    error: unknown,
    operation: string,
    context?: Record<string, unknown>
  ): ErrorPayload {
    if (this.isBaseError(error)) {
      return {
        ...error.toJSON(),
        details: {
          ...error.details,
          operation,
          ...context
        }
      };
    }

    if (error instanceof Error) {
      return {
        code: 'UNKNOWN_ERROR',
        category: 'internal',
        message: error.message,
        details: {
          operation,
          stack: error.stack,
          ...context
        },
        timestamp: Date.now()
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      category: 'internal',
      message: String(error),
      details: {
        operation,
        ...context
      },
      timestamp: Date.now()
    };
  }

  /**
   * Log error based on severity
   *
   * @param errorPayload - Structured error payload
   * @param severity - Log severity level
   * @param operation - Operation context
   */
  private logError(
    errorPayload: ErrorPayload,
    severity: 'error' | 'warn' | 'info',
    operation: string
  ): void {
    const logMessage = `${operation} failed: ${errorPayload.message}`;
    const logDetails = {
      code: errorPayload.code,
      category: errorPayload.category,
      details: errorPayload.details,
      timestamp: new Date(errorPayload.timestamp).toISOString()
    };

    switch (severity) {
      case 'error':
        this.logger.error(logMessage, logDetails);
        break;
      case 'warn':
        this.logger.warn(logMessage, logDetails);
        break;
      case 'info':
        this.logger.info(logMessage, logDetails);
        break;
    }
  }



  /**
   * Notify user of error via Foundry UI notifications
   *
   * @param errorPayload - Structured error payload
   * @param severity - Notification severity
   * @param customMessage - Optional custom user-friendly message
   */
  private notifyUser(
    errorPayload: ErrorPayload,
    severity: 'error' | 'warn' | 'info',
    customMessage?: string
  ): void {
    if (!ui.notifications) {
      return;
    }

    const message = customMessage || this.getUserFriendlyMessage(errorPayload);

    switch (severity) {
      case 'error':
        ui.notifications.error(message);
        break;
      case 'warn':
        ui.notifications.warn(message);
        break;
      case 'info':
        ui.notifications.info(message);
        break;
    }
  }

  /**
   * Convert technical error to user-friendly message
   *
   * @param errorPayload - Structured error payload
   * @returns User-friendly error message
   */
  private getUserFriendlyMessage(errorPayload: ErrorPayload): string {
    const friendlyMessages: Record<string, string> = {
      'DOCUMENT_NOT_FOUND': 'The requested item could not be found.',
      'PERMISSION_DENIED': 'You do not have permission to perform this action.',
      'GAME_NOT_READY': 'Please wait for Foundry to finish loading.',
      'VALIDATION_ERROR': 'Invalid input provided.',
      'INVALID_PAYLOAD': 'Invalid data format.',
      'MISSING_FIELD': 'Required information is missing.',
      'UNKNOWN_COMMAND': 'Unknown operation requested.',
      'FOUNDRY_API_ERROR': 'An error occurred while communicating with Foundry.',
      'CONNECTION_ERROR': 'Connection to the server failed.',
      'TIMEOUT': 'The operation took too long and was cancelled.',
      'INTERNAL_ERROR': 'An unexpected error occurred.',
      'INVALID_FOLDER_NAME': 'Invalid folder name provided.',
      'INVALID_SEARCH_QUERY': 'Invalid search query.',
      'INVALID_NAME': 'Invalid name provided.',
      'INVALID_NUMBER': 'Invalid number provided.',
      'OUT_OF_RANGE': 'Value is out of acceptable range.',
      'INVALID_ARRAY': 'Invalid list of items provided.',
      'INVALID_ID': 'Invalid identifier provided.'
    };

    return friendlyMessages[errorPayload.code] || errorPayload.message;
  }

  /**
   * Type guard to check if error is a BaseError
   *
   * @param error - Error to check
   * @returns True if error is BaseError
   */
  private isBaseError(error: unknown): error is BaseError {
    return (
      error instanceof Error &&
      'code' in error &&
      'category' in error &&
      'toJSON' in error &&
      typeof (error as any).toJSON === 'function'
    );
  }

  /**
   * Handle async operation with automatic error handling
   * Wraps an async operation and handles any errors that occur
   *
   * @param operation - Description of the operation
   * @param fn - Async function to execute
   * @param options - Error handling options
   * @returns Result of the operation or undefined if error occurred
   */
  async handleAsync<T>(
    operation: string,
    fn: () => Promise<T>,
    options: ErrorHandlingOptions = {}
  ): Promise<T | undefined> {
    try {
      return await fn();
    } catch (error) {
      this.handle(error, operation, options);
      return undefined;
    }
  }

  /**
   * Handle sync operation with automatic error handling
   * Wraps a sync operation and handles any errors that occur
   *
   * @param operation - Description of the operation
   * @param fn - Function to execute
   * @param options - Error handling options
   * @returns Result of the operation or undefined if error occurred
   */
  handleSync<T>(
    operation: string,
    fn: () => T,
    options: ErrorHandlingOptions = {}
  ): T | undefined {
    try {
      return fn();
    } catch (error) {
      this.handle(error, operation, options);
      return undefined;
    }
  }

  /**
   * Create a child error handler with a specific context prefix
   *
   * @param contextPrefix - Prefix to add to all operations
   * @returns New ErrorHandler instance
   */
  createChild(contextPrefix: string): ErrorHandler {
    const childLogger = this.logger.createChild(contextPrefix);
    return new ErrorHandler(childLogger);
  }
}

