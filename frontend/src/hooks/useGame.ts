import { useState, useEffect, useCallback } from 'react';
import { initializeGrid, calculateScore, calculateInfluenceSpread, expandGridAroundPlacedTiles } from '../game/hexUtils';
import { generateRandomTileQueue, getNextTileFromQueue, getTileDefinition } from '../game/tileDefinitions';
import { getHexKey } from '../types/gameTypes';
import type { GameState } from '../types/gameTypes';
import { INITIAL_TILES_REMAINING, INITIAL_GRID_RADIUS, SCORE_MILESTONE_THRESHOLD } from '../utils/constants';

// Type for score details
interface ScoreDetails {
  totalScore: number;
  totalEcology: number;
  totalPollution: number;
  totalPopulation: number;
}

export const useGame = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const initialQueue = generateRandomTileQueue();
    const { nextTile, updatedQueue } = getNextTileFromQueue(initialQueue);
    const { nextTile: secondTile, updatedQueue: finalQueue } = getNextTileFromQueue(updatedQueue);

    return {
      grid: initializeGrid(),
      currentScore: 0,
      tilesRemaining: INITIAL_TILES_REMAINING,
      gridRadius: INITIAL_GRID_RADIUS,
      currentTileToPlace: nextTile,
      nextTile: secondTile,
      tileQueue: finalQueue,
    };
  });

  const [scoreBreakdown, setScoreBreakdown] = useState<ScoreDetails>({
    totalScore: 0,
    totalEcology: 0,
    totalPollution: 0,
    totalPopulation: 0,
  });

  // Derived state to indicate if the game is over
  const isGameOver = gameState.tilesRemaining <= 0;

  // Update score when grid changes
  useEffect(() => {
    const newScoreDetails = calculateScore(gameState.grid);
    setGameState(prev => ({ ...prev, currentScore: newScoreDetails.totalScore }));
    setScoreBreakdown(newScoreDetails);
  }, [gameState.grid]);

  // Handle hex click (tile placement)
  const handleHexClick = useCallback((q: number, r: number) => {
    if (!gameState.currentTileToPlace || gameState.tilesRemaining <= 0) return;

    const hexKey = getHexKey(q, r);
    const currentHex = gameState.grid.get(hexKey);
    if (!currentHex) return;

    const newGrid = new Map(gameState.grid);
    newGrid.set(hexKey, {
      ...currentHex,
      type: gameState.currentTileToPlace.type,
    });

    const gridWithInfluence = calculateInfluenceSpread(
      newGrid,
      q,
      r
    );

    const finalGrid = expandGridAroundPlacedTiles(gridWithInfluence);

    const newScoreDetails = calculateScore(finalGrid);
    const previousMilestones = Math.floor(gameState.currentScore / SCORE_MILESTONE_THRESHOLD);
    const newMilestones = Math.floor(newScoreDetails.totalScore / SCORE_MILESTONE_THRESHOLD);
    const bonusTiles = newMilestones - previousMilestones;

    const { nextTile, updatedQueue } = getNextTileFromQueue(gameState.tileQueue);

    setGameState(prev => ({
      ...prev,
      grid: finalGrid,
      currentScore: newScoreDetails.totalScore,
      tilesRemaining: prev.tilesRemaining - 1 + bonusTiles,
      currentTileToPlace: prev.nextTile,
      nextTile: nextTile,
      tileQueue: updatedQueue,
    }));
    setScoreBreakdown(newScoreDetails);
  }, [gameState]);

  // Reset game
  const resetGame = useCallback(() => {
    const initialQueue = generateRandomTileQueue();
    const { nextTile, updatedQueue } = getNextTileFromQueue(initialQueue);
    const { nextTile: secondTile, updatedQueue: finalQueue } = getNextTileFromQueue(updatedQueue);
    
    setGameState({
      grid: initializeGrid(),
      currentScore: 0,
      tilesRemaining: INITIAL_TILES_REMAINING,
      gridRadius: INITIAL_GRID_RADIUS,
      currentTileToPlace: nextTile,
      nextTile: secondTile,
      tileQueue: finalQueue,
    });
    setScoreBreakdown({
        totalScore: 0,
        totalEcology: 0,
        totalPollution: 0,
        totalPopulation: 0,
      });
  }, []);

  return {
    gameState,
    scoreBreakdown,
    isGameOver,
    handleHexClick,
    resetGame,
    getTileDefinition,
  };
};
