export type QueryCategory = 
  | 'character'
  | 'compendium'
  | 'scene'
  | 'world'
  | 'utility'
  | 'write'
  | 'journal'
  | 'dice'
  | 'campaign'
  | 'ownership'
  | 'token'
  | 'map';

export interface QueryMetadata {
  name: string;
  category: QueryCategory;
  description: string;
  requiresGM: boolean;
  isWrite: boolean;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface QueryRegistration {
  method: string;
  handler: (data: unknown) => Promise<unknown>;
  metadata: QueryMetadata;
}

export const QUERY_DEFINITIONS: QueryRegistration[] = [
  {
    method: 'getCharacterInfo',
    handler: null as any,
    metadata: {
      name: 'Get Character Info',
      category: 'character',
      description: 'Retrieve detailed information about a character',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'listActors',
    handler: null as any,
    metadata: {
      name: 'List Actors',
      category: 'character',
      description: 'List all actors in the world',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'searchCompendium',
    handler: null as any,
    metadata: {
      name: 'Search Compendium',
      category: 'compendium',
      description: 'Search compendium packs for content',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'listCreaturesByCriteria',
    handler: null as any,
    metadata: {
      name: 'List Creatures by Criteria',
      category: 'compendium',
      description: 'Filter creatures by CR, type, and abilities',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'getAvailablePacks',
    handler: null as any,
    metadata: {
      name: 'Get Available Packs',
      category: 'compendium',
      description: 'List available compendium packs',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'getActiveScene',
    handler: null as any,
    metadata: {
      name: 'Get Active Scene',
      category: 'scene',
      description: 'Get the currently active scene',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'list-scenes',
    handler: null as any,
    metadata: {
      name: 'List Scenes',
      category: 'scene',
      description: 'List all scenes in the world',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'switch-scene',
    handler: null as any,
    metadata: {
      name: 'Switch Scene',
      category: 'scene',
      description: 'Switch to a different scene',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'getWorldInfo',
    handler: null as any,
    metadata: {
      name: 'Get World Info',
      category: 'world',
      description: 'Get information about the current world',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'ping',
    handler: null as any,
    metadata: {
      name: 'Ping',
      category: 'utility',
      description: 'Health check endpoint',
      requiresGM: false,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'createActorFromCompendium',
    handler: null as any,
    metadata: {
      name: 'Create Actor from Compendium',
      category: 'write',
      description: 'Create an actor from a compendium entry',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'getCompendiumDocumentFull',
    handler: null as any,
    metadata: {
      name: 'Get Compendium Document Full',
      category: 'compendium',
      description: 'Get full details of a compendium document',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'addActorsToScene',
    handler: null as any,
    metadata: {
      name: 'Add Actors to Scene',
      category: 'write',
      description: 'Add actors as tokens to the current scene',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'validateWritePermissions',
    handler: null as any,
    metadata: {
      name: 'Validate Write Permissions',
      category: 'utility',
      description: 'Check if write operations are allowed',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'createJournalEntry',
    handler: null as any,
    metadata: {
      name: 'Create Journal Entry',
      category: 'journal',
      description: 'Create a new journal entry',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'listJournals',
    handler: null as any,
    metadata: {
      name: 'List Journals',
      category: 'journal',
      description: 'List all journal entries',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'getJournalContent',
    handler: null as any,
    metadata: {
      name: 'Get Journal Content',
      category: 'journal',
      description: 'Get content of a journal entry',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'updateJournalContent',
    handler: null as any,
    metadata: {
      name: 'Update Journal Content',
      category: 'journal',
      description: 'Update content of a journal entry',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'request-player-rolls',
    handler: null as any,
    metadata: {
      name: 'Request Player Rolls',
      category: 'dice',
      description: 'Request dice rolls from players',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'low'
    }
  },
  {
    method: 'getEnhancedCreatureIndex',
    handler: null as any,
    metadata: {
      name: 'Get Enhanced Creature Index',
      category: 'compendium',
      description: 'Get pre-computed creature statistics index',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'updateCampaignProgress',
    handler: null as any,
    metadata: {
      name: 'Update Campaign Progress',
      category: 'campaign',
      description: 'Update campaign progress tracking',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'setActorOwnership',
    handler: null as any,
    metadata: {
      name: 'Set Actor Ownership',
      category: 'ownership',
      description: 'Set ownership permissions for an actor',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'high'
    }
  },
  {
    method: 'getActorOwnership',
    handler: null as any,
    metadata: {
      name: 'Get Actor Ownership',
      category: 'ownership',
      description: 'Get ownership permissions for an actor',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'getFriendlyNPCs',
    handler: null as any,
    metadata: {
      name: 'Get Friendly NPCs',
      category: 'character',
      description: 'Get list of friendly NPCs',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'getPartyCharacters',
    handler: null as any,
    metadata: {
      name: 'Get Party Characters',
      category: 'character',
      description: 'Get list of party characters',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'getConnectedPlayers',
    handler: null as any,
    metadata: {
      name: 'Get Connected Players',
      category: 'utility',
      description: 'Get list of connected players',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'findPlayers',
    handler: null as any,
    metadata: {
      name: 'Find Players',
      category: 'utility',
      description: 'Search for players by name',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'findActor',
    handler: null as any,
    metadata: {
      name: 'Find Actor',
      category: 'character',
      description: 'Search for an actor by name or ID',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'moveToken',
    handler: null as any,
    metadata: {
      name: 'Move Token',
      category: 'token',
      description: 'Move a token on the scene',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'updateToken',
    handler: null as any,
    metadata: {
      name: 'Update Token',
      category: 'token',
      description: 'Update token properties',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'deleteTokens',
    handler: null as any,
    metadata: {
      name: 'Delete Tokens',
      category: 'token',
      description: 'Delete tokens from the scene',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'high'
    }
  },
  {
    method: 'getTokenDetails',
    handler: null as any,
    metadata: {
      name: 'Get Token Details',
      category: 'token',
      description: 'Get detailed information about a token',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'toggleTokenCondition',
    handler: null as any,
    metadata: {
      name: 'Toggle Token Condition',
      category: 'token',
      description: 'Toggle a condition/status effect on a token',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'getAvailableConditions',
    handler: null as any,
    metadata: {
      name: 'Get Available Conditions',
      category: 'token',
      description: 'Get list of available status conditions',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'generate-map',
    handler: null as any,
    metadata: {
      name: 'Generate Map',
      category: 'map',
      description: 'Generate a map using AI',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  },
  {
    method: 'check-map-status',
    handler: null as any,
    metadata: {
      name: 'Check Map Status',
      category: 'map',
      description: 'Check status of map generation job',
      requiresGM: true,
      isWrite: false,
      riskLevel: 'low'
    }
  },
  {
    method: 'cancel-map-job',
    handler: null as any,
    metadata: {
      name: 'Cancel Map Job',
      category: 'map',
      description: 'Cancel a map generation job',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'low'
    }
  },
  {
    method: 'upload-generated-map',
    handler: null as any,
    metadata: {
      name: 'Upload Generated Map',
      category: 'map',
      description: 'Upload a generated map to Foundry',
      requiresGM: true,
      isWrite: true,
      riskLevel: 'medium'
    }
  }
];

