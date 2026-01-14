import { GameState } from '@/src/shared/api';
import styles from '../page.module.css';

interface Round {
  currentPlayerIndex: number;
  handSizes: number[];
}

interface PlayersSectionProps {
  gameState: GameState;
  roundState: Round;
  playerIndex: number;
  onChallengeUno: (targetIndex: number) => void;
}

export default function PlayersSection({
  gameState,
  roundState,
  playerIndex,
  onChallengeUno,
}: PlayersSectionProps) {
  return (
    <div className={styles.players_section}>
      <h3>Players</h3>
      {gameState.players.map((player, index) => (
        <div
          key={index}
          className={`${styles.player_card} ${roundState.currentPlayerIndex === index ? styles.current_turn : ''
            } ${roundState.handSizes[index] === 1 && index !== playerIndex ? styles.uno_challengeable : ''}`}
          onClick={() => onChallengeUno(index)}
          title={index !== playerIndex && roundState.handSizes[index] === 1 ? "Click to challenge UNO!" : ""}
          style={{ cursor: index !== playerIndex && roundState.handSizes[index] === 1 ? 'pointer' : 'default' }}
        >
          <div className={styles.player_name}>
            {player} {index === playerIndex && '(You)'}
          </div>
          <div className={styles.player_cards}>
            {roundState.handSizes[index]} card{roundState.handSizes[index] !== 1 ? 's' : ''}
            {roundState.handSizes[index] === 1 && ' 🔔'}
          </div>
          <div style={{ fontSize: '0.85rem', marginTop: '0.25rem', opacity: 0.7 }}>
            Score: {gameState.scores[index]} pts
          </div>
        </div>
      ))}
    </div>
  );
}
