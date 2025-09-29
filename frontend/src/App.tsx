import React, { useState, useEffect } from 'react';
import GameScene from './components/GameScene';
import HighScoreModal from './components/HighScoreModal';
import TilePreview3D from './components/TilePreview3D';
import InstructionsModal from './components/InstructionsModal';
import type { HexState } from './types/gameTypes'; // Only HexState is needed for hovered info
import { useGame } from './hooks/useGame';
import './App.css';

// Type for hovered tile information
interface HoveredTileInfo {
  hexState: HexState;
}

function App() {
  const { gameState, scoreBreakdown, isGameOver, handleHexClick, resetGame, getTileDefinition: getTileDefinitionFromHook } = useGame();

  // UI state
  const [showHighScores, setShowHighScores] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [gameOverScore, setGameOverScore] = useState<number | undefined>(undefined);
  const [hoveredTileInfo, setHoveredTileInfo] = useState<HoveredTileInfo | null>(null);

  // Check if game just ended and show high score modal
  useEffect(() => {
    if (isGameOver && gameState.currentScore > 0) {
      setGameOverScore(gameState.currentScore);
      setShowHighScores(true);
    }
  }, [isGameOver, gameState.currentScore]);

  // Handle tile hover from HexTile
  const handleTileHover = (hexState: HexState | null) => {
    if (hexState) {
      setHoveredTileInfo({ hexState });
    } else {
      setHoveredTileInfo(null);
    }
  };
  
  // Get tile definition for hovered tile, if any
  // Use getTileDefinition from the hook
  const hoveredTileDefinition = hoveredTileInfo ? getTileDefinitionFromHook(hoveredTileInfo.hexState.type) : null;

  return (
    <div className="app-container">
      {/* 3D Game Scene */}
      <div className="game-scene">
        <GameScene
          gameState={gameState}
          onHexClick={handleHexClick}
          selectedTile={gameState.currentTileToPlace}
          onTileHover={handleTileHover} // Pass the new handler
        />
      </div>
      
      {/* UI Overlay */}
        <div className="ui-overlay">
          {/* Tooltip for existing tiles */}
          {/* Tooltip for existing tiles */}
          {hoveredTileInfo && hoveredTileDefinition && (
            <div 
              className="tile-description-tooltip" 
              style={{
                bottom: '20px', // Position at bottom
                left: '50%',    // Center horizontally
                transform: 'translateX(-50%)', // Adjust for element's own width
                position: 'absolute', // Position relative to ui-overlay
                zIndex: 100, // Ensure tooltip is on top
                pointerEvents: 'auto', // Make it interactive
                maxWidth: '250px' // Adjust max-width as needed
              }}
            >
              <div className="tooltip-header">
                <span className="tile-name">{hoveredTileDefinition.name}</span>
              </div>
              <div className="tooltip-description">
                {hoveredTileDefinition.description}
              </div>
            </div>
          )}

          <div className="ui-top-left">
            <div className="game-title">
              EcoHex: Cultivate & Thrive
            </div>
          </div>

          <div className="ui-top-right">
            <div className="score-display">
              Ecological Balance Score: {scoreBreakdown.totalScore.toFixed(0)}
            </div>
            <div className="score-breakdown">
              <div>Ecology: {scoreBreakdown.totalEcology.toFixed(0)}</div>
              <div>Pollution: {scoreBreakdown.totalPollution.toFixed(0)}</div>
              <div>Population: {scoreBreakdown.totalPopulation.toFixed(0)}</div>
            </div>
          </div>

          <div className="ui-bottom-left">
            {/* Game Controls */}
            <div className="game-controls">
              {isGameOver && (
                <div className="game-over">
                  <h2>Game Over!</h2>
                  <p>Final Score: {gameState.currentScore}</p>
                </div>
              )}
              <button onClick={resetGame} className="reset-button">
                New Game
              </button>
              <button 
                onClick={() => setShowHighScores(true)} 
                className="high-scores-button"
              >
                High Scores
              </button>
              <button 
                onClick={() => setShowInstructions(true)}
                className="instructions-button"
              >
                Show Instructions
              </button>
            </div>
          </div>

          <div className="ui-bottom-right">
            {/* Tiles Remaining Display */}
            <div className="turns-display">
                Tiles Remaining: {gameState.tilesRemaining}
            </div>

            {/* Current Tile Description Tooltip */}
            {gameState.currentTileToPlace && (
              <div className="tile-description-tooltip">
                <div className="tooltip-header">
                  <span className="tile-name">{gameState.currentTileToPlace.name}</span>
                </div>
                <div className="tooltip-description">
                  {gameState.currentTileToPlace.description}
                </div>
              </div>
            )}

            {/* 3D Tile Preview */}
            <TilePreview3D
              currentTile={gameState.currentTileToPlace}
              nextTile={gameState.nextTile}
              tilesRemaining={gameState.tilesRemaining}
            />
          </div>
        </div>

        {/* High Score Modal */}
        <HighScoreModal
          isOpen={showHighScores}
          onClose={() => {
            setShowHighScores(false);
            setGameOverScore(undefined);
          }}
          currentScore={gameOverScore}
          onScoreSubmitted={() => {
            setGameOverScore(undefined);
          }}
        />

        {/* Instructions Modal */}
        <InstructionsModal
          isOpen={showInstructions}
          onClose={() => setShowInstructions(false)}
        />
      </div>
    );
}

export default App;
