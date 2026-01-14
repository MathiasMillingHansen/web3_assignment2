import { GameState } from '@/src/shared/api';
import styles from '../page.module.css';
import { useAppDispatch } from '@/src/store/hooks';
import * as slice from '@/src/store/slices/gameStateSlice';

interface PreGameScreenProps {
  gameState: GameState;
  gameId: string;
  playerIndex: number;
  error: string | null;
}

export default function PreGameScreen({
  gameState,
  gameId,
  playerIndex,
  error,
}: PreGameScreenProps) {
  const dispatch = useAppDispatch();

  return (
    <div className={styles.game_container}>
      {error && (
        <div className={styles.error_message}>
          {error}
        </div>
      )}
      <div className={styles.game_over}>
        <h1>Waiting for players...</h1>
        <p>Current Players:</p>
        <ul>
          {gameState.players.map((player, index) => (
            <li key={index}>{player}</li>
          ))}
        </ul>
        <div>
          {playerIndex === 0 && (
            <button
              className={styles.simple_button}
              onClick={() => dispatch(slice.actions.startGameRequest({ gameId, playerIndex }))}
            >
              Start game
            </button>
          )}
        </div>
        <div>Game code: </div>
        <div>{gameId}</div>
      </div>
    </div>
  );
}
