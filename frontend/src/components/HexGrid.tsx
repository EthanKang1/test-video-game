import React, { useState, useMemo } from 'react';
import { Text, Billboard } from '@react-three/drei';
import type { TileDefinition, GameState, HexState, TileType, InfluenceEffect } from '../types/gameTypes'; // Added HexState
import { getHexKey } from '../types/gameTypes';
import { canPlaceTile, getAdjacentHexes, shouldTileBeVisible, axialToWorldPosition } from '../game/hexUtils';
import { getTileDefinition } from '../game/tileDefinitions';
import { getAdjacencyInfluenceEffects } from '../game/scoringRules'; // Import the new function
import HexTile from './HexTile';

interface HexGridProps {
  gameState: GameState;
  onHexClick: (q: number, r: number) => void;
  selectedTile: TileDefinition | null;
  onTileHover: (hexState: HexState | null) => void; // Removed screenPosition
}

const HexGrid: React.FC<HexGridProps> = ({
  gameState,
  onHexClick,
  selectedTile,
  onTileHover, // Destructure new prop
}) => {
  const [hoveredHex, setHoveredHex] = useState<{ q: number; r: number } | null>(null);
  const [influencePreview, setInfluencePreview] = useState<Set<string>>(new Set());
  const [tileInfluences, setTileInfluences] = useState<Map<string, Array<{ property: string; value: number }>>>(new Map());

  // Convert grid Map to array for rendering, filtering for visible tiles only
  const hexes = useMemo(() => {
    return Array.from(gameState.grid.entries())
      .filter(([, hexState]) => shouldTileBeVisible(gameState.grid, hexState.q, hexState.r))
      .map(([key, hexState]) => ({
        key,
        hexState,
      }));
  }, [gameState.grid]);

  // Handle hex hover to show influence preview
  const handleHexHover = (q: number, r: number, isHovered: boolean) => { // Removed screenPosition
    if (!isHovered) {
      setHoveredHex(null);
      setInfluencePreview(new Set());
      setTileInfluences(new Map());
      return;
    }

    if (gameState.grid.size === 0) {
      // If there are no tiles on the board, there can be no adjacency influences
      setInfluencePreview(new Set());
      setTileInfluences(new Map());
      return;
    }

    if (selectedTile && canPlaceTile(gameState.grid, q, r)) {
      setHoveredHex({ q, r });
      
      // Calculate which hexes would be influenced and their specific property changes
      const adjacentHexes = getAdjacentHexes(q, r);
      const influencedKeys = new Set<string>();
      const influences = new Map<string, InfluenceEffect[]>(); // Use InfluenceEffect[] for type safety
      
      adjacentHexes.forEach(({ q: adjQ, r: adjR }) => {
        const adjKey = getHexKey(adjQ, adjR);
        const adjacentHex = gameState.grid.get(adjKey);
        
        // Check if adjacentHex exists and is not an 'EMPTY' tile type
        if (adjacentHex && adjacentHex.type !== 'EMPTY') {
          // Get specific influence effects based on both the selected tile type and the adjacent tile type
          const effectsToApply = getAdjacencyInfluenceEffects(selectedTile.type, adjacentHex.type);
          
          if (effectsToApply.length > 0) { // Only add if there are actual effects
            influencedKeys.add(adjKey);
            influences.set(adjKey, effectsToApply);
          }
        }
      });
      
      setInfluencePreview(influencedKeys);
      setTileInfluences(influences);
    } else {
      setHoveredHex(null);
      setInfluencePreview(new Set());
      setTileInfluences(new Map());
    }
  };

  // Handle hex click
  const handleHexClick = (q: number, r: number) => {
    if (selectedTile && canPlaceTile(gameState.grid, q, r)) {
      onHexClick(q, r);
    }
  };

  // Get color for property type
  const getPropertyColor = (property: string): string => {
    switch (property) {
      case 'ECOLOGY':
        return '#00FF00'; // Green
      case 'POLLUTION':
        return '#FF0000'; // Red
      case 'POPULATION':
        return '#0099FF'; // Blue
      default:
        return '#FFFFFF'; // White
    }
  };

  // Format property display text
  const formatPropertyText = (property: string, value: number): string => {
    const sign = value > 0 ? '+' : '';
    return `${sign}${value} ${property.charAt(0) + property.slice(1).toLowerCase()}`;
  };

  // Calculate maximum sprite height for a tile type to position text above entities
  const getMaxSpriteHeight = (tileType: string): number => {
    const tileDefinition = getTileDefinition(tileType as TileType);
    if (!tileDefinition) return 0.3; // Default fallback
    
    const baseHeight = tileDefinition.visuals.height || 0.1;
    let maxSpriteHeight = baseHeight;
    
    // Estimate sprite heights based on type and scale
    if (tileDefinition.visuals.proceduralSprites) {
      tileDefinition.visuals.proceduralSprites.forEach(spriteConfig => {
        let estimatedSpriteHeight = 0;
        
        // Rough estimates based on sprite types (these are approximations)
        switch (spriteConfig.spriteType) {
          case 'tree_pine':
            estimatedSpriteHeight = 1.0; // Trees are tall
            break;
          case 'building_residential':
            estimatedSpriteHeight = 0.8; // Buildings are moderately tall
            break;
          case 'mountain_peak':
            estimatedSpriteHeight = 1.2; // Mountains are the tallest
            break;
          case 'wheat_stalk':
            estimatedSpriteHeight = 0.4; // Wheat is medium height
            break;
          case 'rock_large':
            estimatedSpriteHeight = 0.6; // Large rocks are moderately tall
            break;
          case 'water_surface':
          case 'water_puddle':
            estimatedSpriteHeight = 0.1; // Water is flat
            break;
          case 'grass_blade':
            estimatedSpriteHeight = 0.2; // Grass is short
            break;
          case 'rock_small':
            estimatedSpriteHeight = 0.3; // Small rocks
            break;
          case 'dirt_mound':
            estimatedSpriteHeight = 0.2; // Dirt mounds are low
            break;
          default:
            estimatedSpriteHeight = 0.5; // Generic fallback
        }
        
        // Scale by the maximum scale factor
        const scaledHeight = estimatedSpriteHeight * spriteConfig.scale.max;
        maxSpriteHeight = Math.max(maxSpriteHeight, baseHeight + scaledHeight);
      });
    }
    
    return maxSpriteHeight;
  };

  return (
    <group>
      {hexes.map(({ key, hexState }) => {
        const isHovered = Boolean(hoveredHex && hoveredHex.q === hexState.q && hoveredHex.r === hexState.r);
        const canPlace = selectedTile ? canPlaceTile(gameState.grid, hexState.q, hexState.r) : false;
        
        return (
          <HexTile
            key={key}
            hexState={hexState}
            position={[hexState.q, 0, hexState.r]}
            onClick={() => handleHexClick(hexState.q, hexState.r)}
            onHover={(hovered) => handleHexHover(hexState.q, hexState.r, hovered)} // Removed screenPosition
            isHovered={isHovered}
            canPlace={canPlace}
            previewTile={isHovered && canPlace ? selectedTile : null}
            onTileHover={onTileHover} // Pass onTileHover prop
          />
        );
      })}
      
      {/* Influence preview indicators */}
      {gameState.grid.size > 0 && Array.from(influencePreview).map((hexKey) => {
        const hex = gameState.grid.get(hexKey);
        const influences = tileInfluences.get(hexKey);
        if (!hex || !selectedTile || !influences) return null;
        
        const hexRadius = 0.45;
        const [x, , z] = axialToWorldPosition(hex.q, hex.r, hexRadius);
        const influencePosition: [number, number, number] = [x, 0.3, z];
        
        return (
          <group key={`influence-${hexKey}`}>
            <mesh position={influencePosition} rotation={[-Math.PI / 2, 0, Math.PI / 3]}>
              <ringGeometry args={[0.3, 0.4, 6]} />
              <meshBasicMaterial
                color="#00FF00"
                transparent
                opacity={0.5}
              />
            </mesh>
            
            {/* Floating text showing property changes */}
            {(() => {
              // Aggregate influences by property
              const aggregatedInfluences = new Map<string, number>();
              influences.forEach(influence => {
                aggregatedInfluences.set(
                  influence.property,
                  (aggregatedInfluences.get(influence.property) || 0) + influence.value
                );
              });

              return Array.from(aggregatedInfluences.entries()).map(([property, value], index) => {
                // Calculate text position based on the tile's sprite height + padding
                const maxSpriteHeight = getMaxSpriteHeight(hex.type);
                const padding = 0.2; // Additional space above sprites for readability
                const textPosition: [number, number, number] = [
                  x, 
                  maxSpriteHeight + padding + (index * 0.2), // Position above sprites with vertical stacking
                  z
                ];
                
                return (
                  <Billboard
                    key={`text-${hexKey}-${property}-billboard`}
                    position={textPosition}
                  >
                    <Text
                      fontSize={0.15}
                      color={getPropertyColor(property)}
                      anchorX="center"
                      anchorY="middle"
                      outlineWidth={0.02}
                      outlineColor="#000000"
                    >
                      {formatPropertyText(property, value)}
                    </Text>
                  </Billboard>
                );
              });
            })()}
          </group>
        );
      })}
    </group>
  );
};

export default HexGrid;
