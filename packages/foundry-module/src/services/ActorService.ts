import { MODULE_ID, ERROR_MESSAGES, LIMITS, TOKEN_DISPOSITIONS } from '../constants.js';
import type { IDisposable } from '../core/Container.js';

export interface ActorSummary {
  id: string;
  name: string;
  type: string;
  img?: string;
}

export interface CharacterInfo {
  id: string;
  name: string;
  type: string;
  img?: string;
  system: Record<string, unknown>;
  items: CharacterItem[];
  effects: CharacterEffect[];
  actions?: any[];
  itemVariants?: any[];
  itemToggles?: any[];
}

export interface CharacterItem {
  id: string;
  name: string;
  type: string;
  img?: string;
  system: Record<string, unknown>;
}

export interface CharacterEffect {
  id: string;
  name: string;
  icon?: string;
  disabled: boolean;
  duration?: {
    type: string;
    duration?: number;
    remaining?: number;
  };
}

export interface IActorService extends IDisposable {
  getCharacterInfo(identifier: string): Promise<CharacterInfo>;
  listActors(): Promise<ActorSummary[]>;
  findActor(identifier: string): Promise<ActorSummary | null>;
  getPartyCharacters(): Promise<ActorSummary[]>;
  getFriendlyNPCs(): Promise<ActorSummary[]>;
}

export class ActorService implements IActorService {
  
  validateFoundryState(): void {
    if (!game || !game.ready) {
      throw new Error(ERROR_MESSAGES.FOUNDRY_NOT_READY);
    }
  }

  private sanitizeData(data: any, depth = 0, maxDepth = 10): any {
    if (depth > maxDepth) {
      return '[Max depth reached]';
    }

    if (data === null || data === undefined) {
      return data;
    }

    if (typeof data !== 'object') {
      return data;
    }

    if (Array.isArray(data)) {
      return data.map(item => this.sanitizeData(item, depth + 1, maxDepth));
    }

    const sanitized: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (key === 'password' || key === 'token' || key === 'apiKey') {
        continue;
      }
      sanitized[key] = this.sanitizeData(value, depth + 1, maxDepth);
    }
    return sanitized;
  }

  async getCharacterInfo(identifier: string): Promise<CharacterInfo> {
    this.validateFoundryState();

    let actor: Actor | undefined;

    if (identifier.length >= LIMITS.FOUNDRY_ID_MIN_LENGTH) {
      actor = game.actors.get(identifier);
    }
    
    if (!actor) {
      actor = game.actors.find(a => 
        a.name?.toLowerCase() === identifier.toLowerCase()
      );
    }

    if (!actor) {
      throw new Error(`${ERROR_MESSAGES.CHARACTER_NOT_FOUND}: ${identifier}`);
    }

    const characterData: CharacterInfo = {
      id: actor.id || '',
      name: actor.name || '',
      type: actor.type,
      ...(actor.img ? { img: actor.img } : {}),
      system: this.sanitizeData((actor as any).system),
      items: actor.items.map(item => ({
        id: item.id,
        name: item.name,
        type: item.type,
        ...(item.img ? { img: item.img } : {}),
        system: this.sanitizeData((item as any).system),
      })),
      effects: actor.effects.map(effect => ({
        id: effect.id,
        name: effect.name || '',
        icon: effect.icon,
        disabled: effect.disabled,
        duration: effect.duration ? {
          type: (effect.duration as any).type || 'none',
          duration: (effect.duration as any).duration,
          remaining: (effect.duration as any).remaining,
        } : undefined,
      })),
    };

    if ((actor as any).system?.actions) {
      characterData.actions = this.sanitizeData((actor as any).system.actions);
    }

    return characterData;
  }

  async listActors(): Promise<ActorSummary[]> {
    this.validateFoundryState();

    return game.actors.map(actor => ({
      id: actor.id || '',
      name: actor.name || '',
      type: actor.type,
      ...(actor.img ? { img: actor.img } : {}),
    }));
  }

  private findActorByIdentifier(identifier: string): Actor | undefined {
    return game.actors?.get(identifier) ||
           game.actors?.getName(identifier) ||
           Array.from(game.actors || []).find(a =>
             a.name?.toLowerCase().includes(identifier.toLowerCase())
           );
  }

  async findActor(identifier: string): Promise<ActorSummary | null> {
    this.validateFoundryState();

    try {
      const actor = this.findActorByIdentifier(identifier);
      return actor ? {
        id: actor.id,
        name: actor.name,
        type: actor.type,
        ...(actor.img ? { img: actor.img } : {}),
      } : null;
    } catch (error) {
      console.error(`[${MODULE_ID}] Error finding actor:`, error);
      return null;
    }
  }

  async getPartyCharacters(): Promise<ActorSummary[]> {
    this.validateFoundryState();

    try {
      const partyCharacters = Array.from(game.actors || []).filter(actor =>
        actor.hasPlayerOwner && actor.type === 'character'
      );

      return partyCharacters.map(actor => ({
        id: actor.id || '',
        name: actor.name || 'Unknown',
        type: actor.type,
        ...(actor.img ? { img: actor.img } : {}),
      })).filter(c => c.id);
    } catch (error) {
      console.error(`[${MODULE_ID}] Error getting party characters:`, error);
      return [];
    }
  }

  async getFriendlyNPCs(): Promise<ActorSummary[]> {
    this.validateFoundryState();

    try {
      const scene = game.scenes?.find(s => s.active);
      if (!scene) {
        return [];
      }

      const friendlyTokens = scene.tokens.filter((token: any) =>
        token.disposition === TOKEN_DISPOSITIONS.FRIENDLY
      );

      return friendlyTokens.map((token: any) => ({
        id: token.actor?.id || token.id || '',
        name: token.name || token.actor?.name || 'Unknown',
        type: token.actor?.type || 'npc',
        ...(token.actor?.img ? { img: token.actor.img } : {}),
      })).filter(t => t.id);
    } catch (error) {
      console.error(`[${MODULE_ID}] Error getting friendly NPCs:`, error);
      return [];
    }
  }

  dispose(): void {
  }
}

