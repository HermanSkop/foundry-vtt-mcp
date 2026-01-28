import type { BaseError } from './errors.js';

export type PermissionLevel = 'none' | 'player' | 'trusted' | 'assistant' | 'gm';

export interface CommandContext {
  requestId: string;
  userId: string;
  timestamp: number;
}

export interface Command<T = unknown> {
  type: string;
  payload: T;
  context: CommandContext;
}

export interface CommandResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: BaseError;
}

export interface ActorCreatePayload {
  name: string;
  type: string;
  img?: string;
  system?: Record<string, unknown>;
  items?: Array<Record<string, unknown>>;
  folder?: string;
}

export interface ActorUpdatePayload {
  id: string;
  updates: Record<string, unknown>;
}

export interface ActorDeletePayload {
  id: string;
}

export interface ActorGetPayload {
  id: string;
}

export interface NPCGeneratePayload {
  name: string;
  race?: string;
  class?: string;
  level?: number;
  alignment?: string;
  background?: string;
  abilities?: {
    str?: number;
    dex?: number;
    con?: number;
    int?: number;
    wis?: number;
    cha?: number;
  };
  hp?: number;
  ac?: number;
  description?: string;
  img?: string;
}

export interface ActorResult {
  id: string;
  name: string;
  type: string;
  img?: string;
}

