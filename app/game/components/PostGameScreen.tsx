import { GameState } from '@/src/shared/api';
import styles from '../page.module.css';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import * as slice from '@/src/store/slices/gameStateSlice';

interface PostGameScreenProps {
  gameState: GameState;
  gameId: string;
  playerIndex: number;
  error: string | null;
}

export default function PostGameScreen({
  gameState,
  gameId,
  playerIndex,
  error,
}: PostGameScreenProps) {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector(state => state.gameState.isLoading);

  const roundState = gameState.round!;
  const iWon = roundState.winner === playerIndex;

  return (
    <div className={styles.game_container}>
      {error && (
        <div className={styles.error_message}>
          {error}
        </div>
      )}
      <div className={styles.game_over}>
        <div className={styles.winner_message}>
          {iWon ? '🎉 You Won! 🎉' : 'Game Over'}
        </div>
        <h2>Winner: {gameState.players[roundState.winner!]}</h2>
        <div style={{ marginTop: '2rem' }}>
          <h3>Scores:</h3>
          {gameState.players.map((player, index) => (
            <div key={index} style={{ fontSize: '1.2rem', margin: '0.5rem 0' }}>
              {player}: {gameState.scores[index]} points
            </div>
          ))}
        </div>
        {playerIndex === 0 && (
          <button
            onClick={() => dispatch(slice.actions.startGameRequest({ gameId, playerIndex }))}
            disabled={isLoading}
            className={styles.simple_button}
            style={{ marginTop: '2rem' }}
          >
            {isLoading ? 'Starting...' : 'Start New Round'}
          </button>
        )}
      </div>
    </div>
  );
}
