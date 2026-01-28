export interface GameEvent {
  eventType: string;
  data: unknown;
  source?: {
    userId?: string;
    documentId?: string;
  };
  timestamp: number;
}

export interface ActorEventData {
  id: string;
  name: string;
  type: string;
  img?: string;
  system?: Record<string, unknown>;
}

export interface ActorCreatedEvent extends GameEvent {
  eventType: 'actor.created';
  data: ActorEventData;
}

export interface ActorUpdatedEvent extends GameEvent {
  eventType: 'actor.updated';
  data: {
    id: string;
    changes: Record<string, unknown>;
    actor: ActorEventData;
  };
}

export interface ActorDeletedEvent extends GameEvent {
  eventType: 'actor.deleted';
  data: {
    id: string;
    name: string;
  };
}

export type TransformFn = (args: unknown[]) => Partial<GameEvent> | null;

