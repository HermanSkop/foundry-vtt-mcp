/**
 * Foundry VTT Type Augmentations
 * These augment the types from @league-of-foundry-developers/foundry-vtt-types
 */

// Augment the foundry.utils namespace
declare namespace foundry.utils {
    function deepClone<T>(original: T, options?: object): T;
    function randomID(length?: number): string;
}

// Augment the Users collection to be iterable
declare global {
    interface Users extends Iterable<User> {
        map<T>(callback: (user: User) => T): T[];
        filter(callback: (user: User) => boolean): User[];
        find(callback: (user: User) => boolean): User | undefined;
        values(): IterableIterator<User>;
        [Symbol.iterator](): Iterator<User>;
    }

    interface User {
        active: boolean;
    }

    interface ChatMessage {
        id: string;
    }

    namespace ChatMessage {
        function getSpeaker(options?: { actor?: any; token?: any; alias?: string }): any;
    }
}

export {};
