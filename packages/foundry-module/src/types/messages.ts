export type MessageType = 'request' | 'response' | 'event' | 'subscribe' | 'unsubscribe' | 'ping' | 'pong' | 'error';

export interface MessageEnvelope {
  version: '1.0';
  id: string;
  correlationId?: string;
  timestamp: number;
  type: MessageType;
  payload: unknown;
}

export interface RequestPayload {
  command: string;
  data: unknown;
  options?: {
    timeout?: number;
  };
}

export interface RequestMessage extends MessageEnvelope {
  type: 'request';
  payload: RequestPayload;
}

export interface ResponsePayload {
  success: boolean;
  data?: unknown;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ResponseMessage extends MessageEnvelope {
  type: 'response';
  correlationId: string;
  payload: ResponsePayload;
}

export interface EventPayload {
  eventType: string;
  data: unknown;
  source?: {
    userId?: string;
    documentId?: string;
  };
}

export interface EventMessage extends MessageEnvelope {
  type: 'event';
  payload: EventPayload;
}

export interface SubscribePayload {
  eventTypes: string[];
}

export interface SubscribeMessage extends MessageEnvelope {
  type: 'subscribe';
  payload: SubscribePayload;
}

export interface UnsubscribeMessage extends MessageEnvelope {
  type: 'unsubscribe';
  payload: SubscribePayload;
}

export interface PingMessage extends MessageEnvelope {
  type: 'ping';
  payload: Record<string, never>;
}

export interface PongMessage extends MessageEnvelope {
  type: 'pong';
  payload: Record<string, never>;
}

export interface ErrorMessagePayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface ErrorMessage extends MessageEnvelope {
  type: 'error';
  payload: ErrorMessagePayload;
}

export type InboundMessage = RequestMessage | SubscribeMessage | UnsubscribeMessage | PingMessage | PongMessage;
export type OutboundMessage = ResponseMessage | EventMessage | PongMessage | ErrorMessage;

