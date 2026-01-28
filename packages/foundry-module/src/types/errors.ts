export type ErrorCategory = 'validation' | 'execution' | 'communication' | 'permission' | 'internal';

export interface ErrorPayload {
  code: string;
  category: ErrorCategory;
  message: string;
  details?: unknown;
  timestamp: number;
}

export abstract class BaseError extends Error {
  abstract readonly code: string;
  abstract readonly category: ErrorCategory;
  readonly timestamp: number = Date.now();

  constructor(message: string, public readonly details?: unknown) {
    super(message);
    this.name = this.constructor.name;
  }

  toJSON(): ErrorPayload {
    return {
      code: this.code,
      category: this.category,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp
    };
  }
}

export class ValidationError extends BaseError {
  readonly category = 'validation' as const;
  constructor(readonly code: string, message: string, details?: unknown) {
    super(message, details);
  }
}

export class InvalidPayloadError extends ValidationError {
  constructor(message: string, details?: unknown) {
    super('INVALID_PAYLOAD', message, details);
  }
}

export class MissingFieldError extends ValidationError {
  constructor(field: string) {
    super('MISSING_FIELD', `Required field missing: ${field}`, { field });
  }
}

export class UnknownCommandError extends ValidationError {
  constructor(commandType: string) {
    super('UNKNOWN_COMMAND', `Unknown command: ${commandType}`, { commandType });
  }
}

export class ExecutionError extends BaseError {
  readonly category = 'execution' as const;
  constructor(readonly code: string, message: string, details?: unknown) {
    super(message, details);
  }
}

export class DocumentNotFoundError extends ExecutionError {
  constructor(type: string, id: string) {
    super('DOCUMENT_NOT_FOUND', `${type} with id ${id} not found`, { type, id });
  }
}

export class FoundryAPIError extends ExecutionError {
  constructor(operation: string, originalError: Error) {
    super('FOUNDRY_API_ERROR', `Foundry API error during ${operation}: ${originalError.message}`, {
      operation,
      originalMessage: originalError.message
    });
  }
}

export class GameNotReadyError extends ExecutionError {
  constructor() {
    super('GAME_NOT_READY', 'Game is not ready');
  }
}

export class CommunicationError extends BaseError {
  readonly category = 'communication' as const;
  constructor(readonly code: string, message: string, details?: unknown) {
    super(message, details);
  }
}

export class ConnectionError extends CommunicationError {
  constructor(message: string) {
    super('CONNECTION_ERROR', message);
  }
}

export class TimeoutError extends CommunicationError {
  constructor(operation: string, timeoutMs: number) {
    super('TIMEOUT', `Operation ${operation} timed out after ${timeoutMs}ms`, { operation, timeoutMs });
  }
}

export class PermissionError extends BaseError {
  readonly category = 'permission' as const;
  readonly code = 'PERMISSION_DENIED';

  constructor(operation: string, required: string, actual: string) {
    super(`Permission denied for ${operation}. Required: ${required}, Actual: ${actual}`, {
      operation, required, actual
    });
  }
}

export class InternalError extends BaseError {
  readonly category = 'internal' as const;
  readonly code = 'INTERNAL_ERROR';

  constructor(message: string, originalError?: Error) {
    super(message, originalError ? {
      originalMessage: originalError.message,
      stack: originalError.stack
    } : undefined);
  }
}

