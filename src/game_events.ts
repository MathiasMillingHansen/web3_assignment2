// Simple in-memory pub-sub system for game state updates
// This will notify all subscribers when a game state changes

type GameUpdateListener = (gameId: string) => void;

class GameEventEmitter {
  private listeners: Map<string, Set<GameUpdateListener>> = new Map();

  constructor() {
  }

  subscribe(gameId: string, listener: GameUpdateListener): () => void {
    if (!this.listeners.has(gameId)) {
      this.listeners.set(gameId, new Set());
    }
    this.listeners.get(gameId)!.add(listener);

    // Return unsubscribe function
    return () => {
      const gameListeners = this.listeners.get(gameId);
      if (gameListeners) {
        gameListeners.delete(listener);
        if (gameListeners.size === 0) {
          this.listeners.delete(gameId);
        }
      }
    };
  }

  emit(gameId: string): void {
    const gameListeners = this.listeners.get(gameId);
    if (gameListeners) {
      gameListeners.forEach(listener => listener(gameId));
    }
  }
}

// Use globalThis to ensure singleton across module reloads in development
const globalForGameEvents = globalThis as unknown as {
  gameEvents: GameEventEmitter | undefined;
};

export const gameEvents = globalForGameEvents.gameEvents ?? new GameEventEmitter();
globalForGameEvents.gameEvents = gameEvents;
