"use client";

import { useAppSelector, useAppDispatch } from '@/src/store/hooks';
import * as slice from '@/src/store/slices/gameStateSlice';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from './page.module.css';
import { GameState } from '@/src/shared/api';
import PreGameScreen from './components/PreGameScreen';
import PostGameScreen from './components/PostGameScreen';
import GameBoard from './components/GameBoard';

interface GameClientProps {
  initialGameState?: GameState;
}

function GamePageContent({ initialGameState }: GameClientProps) {
  const searchParams = useSearchParams();
  const gameId = searchParams.get('gameId') ?? '';
  const playerIndex = parseInt(searchParams.get('playerIndex') ?? '0');
  const reduxGameState = useAppSelector(state => state.gameState.currentGame);
  const gameState = reduxGameState || initialGameState;
  const isLoading = useAppSelector(state => state.gameState.isLoading);
  const error = useAppSelector(state => state.gameState.error);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (initialGameState && !reduxGameState) {
        dispatch(slice.actions.gameStateUpdate(initialGameState));
    }
  }, [dispatch, initialGameState, reduxGameState]);

  useEffect(() => {
    dispatch(slice.actions.subscribeToGameRequest({ gameId, playerIndex }));
    return () => { // Cleanup when unmounted
      dispatch(slice.actions.unsubscribeFromGame());
    };
  }, [dispatch, gameId, playerIndex]);

  if (!gameState) {
    return (
      <div className={styles.game_container}>
        <div className={styles.game_over}>
          <h1>No active game</h1>
          <p>Join or create a game from the lobby</p>
        </div>
      </div>
    );
  }

  if (gameState.status == 'PRE-GAME') {
    return (
      <PreGameScreen
        gameState={gameState}
        gameId={gameId}
        playerIndex={playerIndex}
        error={error}
      />
    );
  }

  if (gameState.status == 'POST-GAME') {
    return (
      <PostGameScreen
        gameState={gameState}
        gameId={gameId}
        playerIndex={playerIndex}
        error={error}
      />
    );
  }

  if (gameState.status == 'IN-GAME') {
    return (
      <GameBoard
        gameState={gameState}
        gameId={gameId}
        playerIndex={playerIndex}
      />
    );
  }

  return <div>Unknown game state: {gameState.status}</div>;
}

export default function GameClient({ initialGameState }: GameClientProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <GamePageContent initialGameState={initialGameState} />
    </Suspense>
  );
}
