import GameClient from './GameClient';
import * as db from '@/src/file_database';
import { Game } from '@/src/model/game';
import { gameStateForPlayer } from '@/app/api/game/util';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function GamePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const gameId = typeof params.gameId === 'string' ? params.gameId : '';
  const playerIndexStr = typeof params.playerIndex === 'string' ? params.playerIndex : '0';
  const playerIndex = parseInt(playerIndexStr);

  let initialGameState = undefined;

  if (gameId) {
    try {
      const game = await db.find<Game>('game', gameId);
      if (game) {
        initialGameState = gameStateForPlayer(game, playerIndex);
      }
    } catch (e) {
      console.error('Failed to fetch initial game state:', e);
    }
  }

  return <GameClient initialGameState={initialGameState} />;
}
