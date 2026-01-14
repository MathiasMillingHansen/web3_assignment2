"use client";

import { useAppDispatch, useAppSelector } from '@/src/store/hooks';
import {
  getCardDisplay,
  getCardColor,
  getCurrentPlayerName,
} from '@/src/client/gameState';
import * as slice from '@/src/store/slices/gameStateSlice';
import { Color } from '@/src/model/card';
import { useState } from 'react';
import styles from '../page.module.css';
import { challengeUnoAction, drawCardAction, playCardAction, sayUnoAction, GameState, RoundState } from '@/src/shared/api';
import PlayersSection from './PlayersSection';
import ColorPickerModal from './ColorPickerModal';

interface GameBoardProps {
  gameState: GameState;
  gameId: string;
  playerIndex: number;
}

export default function GameBoard({ gameState, gameId, playerIndex }: GameBoardProps) {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector(state => state.gameState.isLoading);
  const error = useAppSelector(state => state.gameState.error);

  const [wildCardIndex, setWildCardIndex] = useState<number | null>(null);
  const [saidUno, setSaidUno] = useState(false);

  const roundState = gameState.round!;
  const myTurn = roundState.currentPlayerIndex === playerIndex;
  const currentPlayer = getCurrentPlayerName(gameState);

  const handlePlayCard = (cardIndex: number) => {
    if (!myTurn) return;

    const card = roundState.myHand[cardIndex];

    // Wild cards need color selection
    if (card.type === 'WILD' || card.type === 'WILD DRAW') {
      setWildCardIndex(cardIndex);
      return;
    }

    // Send action to server
    dispatch(slice.actions.playActionRequest({ gameId, playerIndex, action: playCardAction(cardIndex) }));

    // Reset UNO flag after playing
    setSaidUno(false);
  };

  const handleColorSelect = (color: Color) => {
    if (wildCardIndex !== null) {
      dispatch(slice.actions.playActionRequest({ gameId, playerIndex, action: playCardAction(wildCardIndex, color) }));
      setWildCardIndex(null);
      // Reset UNO flag after playing
      setSaidUno(false);
    }
  };

  const handleDrawCard = () => {
    if (!myTurn) return;
    dispatch(slice.actions.playActionRequest({ gameId, playerIndex, action: drawCardAction() }));
    // Reset UNO flag when drawing
    setSaidUno(false);
  };

  const handleSayUno = () => {
    if (!myTurn) return;
    // Send SAY_UNO action immediately
    dispatch(slice.actions.playActionRequest({ gameId, playerIndex, action: sayUnoAction() }));
    setSaidUno(true);
  };

  const handleChallengeUno = (targetIndex: number) => {
    // Don't challenge yourself
    if (targetIndex === playerIndex) return;

    // Check if player has 1 card (potential UNO situation)
    if (roundState.handSizes[targetIndex] === 1) {
      const confirmed = confirm(
        `Challenge ${gameState.players[targetIndex]} for not saying UNO?`
      );
      if (confirmed) {
        dispatch(slice.actions.playActionRequest({ gameId, playerIndex, action: challengeUnoAction(targetIndex) }));
      }
    }
  };

  return (
    <div className={styles.game_container}>
      {error && (
        <div className={styles.error_message}>
          {error}
        </div>
      )}

      <div className={styles.game_board}>
        {/* Left Section - Players List */}
        <PlayersSection
          gameState={gameState}
          roundState={roundState}
          playerIndex={playerIndex}
          onChallengeUno={handleChallengeUno}
        />

        {/* Center Section - Game Area */}
        <div className={styles.center_section}>
          {/* Top Card */}
          {roundState.topCard && (
            <div className={styles.discard_pile}>
              <h3>Discard Pile</h3>
              <div
                className={styles.top_card}
                style={{ backgroundColor: roundState.currentColor.toLowerCase() }}
              >
                {getCardDisplay(roundState.topCard)}
              </div>
              <p style={{ marginTop: '1rem' }}>
                Current Color: <strong>{roundState.currentColor}</strong>
              </p>
            </div>
          )}

          {/* Draw Pile */}
          <div className={styles.draw_pile_section}>
            <button
              onClick={handleDrawCard}
              disabled={!myTurn || isLoading}
              className={styles.draw_button}
            >
              {isLoading ? 'Drawing...' : 'Draw Card'}
            </button>

            {/* Say UNO Button - show when player has 2 cards */}
            {roundState.myHand.length === 2 && (
              <button
                onClick={handleSayUno}
                disabled={!myTurn || isLoading || saidUno}
                className={`${styles.uno_button} ${saidUno ? styles.uno_said : ''}`}
              >
                {saidUno ? '✓ UNO!' : 'Say UNO!'}
              </button>
            )}
          </div>

          {/* Your Hand */}
          <div className={styles.my_hand}>
            <h3>Your Hand ({roundState.myHand.length} cards)</h3>
            <div className={styles.cards_container}>
              {roundState.myHand.map((card, index) => (
                <div
                  key={index}
                  onClick={() => handlePlayCard(index)}
                  className={`${styles.card} ${myTurn ? styles.playable : ''} ${
                    card.type === 'WILD' || card.type === 'WILD DRAW' ? styles.card_wild : ''
                  }`}
                  style={card.type === 'WILD' || card.type === 'WILD DRAW' ? {} : { backgroundColor: getCardColor(card) }}
                >
                  {getCardDisplay(card)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section - Game Info */}
        <div className={styles.info_section}>
          <h3>Game Info</h3>
          <div style={{ marginTop: '1rem' }}>
            <p><strong>Current Turn:</strong></p>
            <p>{currentPlayer} {myTurn && '(You)'}</p>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <p><strong>Direction:</strong></p>
            <p style={{ fontSize: '2rem' }}>
              {roundState.direction === 1 ? '→' : '←'}
            </p>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <p><strong>Scores:</strong></p>
            {gameState.players.map((player, index) => (
              <div key={index} style={{ marginTop: '0.5rem' }}>
                {player}: {gameState.scores[index]}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Color Picker Modal */}
      <ColorPickerModal
        wildCardIndex={wildCardIndex}
        onColorSelect={handleColorSelect}
        onCancel={() => setWildCardIndex(null)}
      />
    </div>
  );
}
