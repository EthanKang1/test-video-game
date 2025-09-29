import type { TileType, InfluenceEffect } from '../types/gameTypes';
import { getTileDefinition } from './tileDefinitions';

/**
 * Calculates the influence effects a placed tile has on an adjacent tile.
 * This is where complex scoring relationships based on adjacency can be defined.
 *
 * @param playedTileType The type of the tile that was just placed.
 * @param adjacentTileType The type of the adjacent tile being influenced.
 * @returns An array of InfluenceEffect objects to apply to the adjacent tile.
 */
export const getAdjacencyInfluenceEffects = (
  placedTileType: TileType,
  adjacentTileType: TileType
): InfluenceEffect[] => {
  const placedTileDefinition = getTileDefinition(placedTileType);

  if (!placedTileDefinition) {
    return [];
  }

  const effectsToApply: InfluenceEffect[] = [];

  placedTileDefinition.adjacencyBonuses.forEach(bonus => {
    // Check if the bonus applies to the specific adjacent tile type or to 'ANY' tile type
    if (bonus.appliesTo === adjacentTileType || bonus.appliesTo === 'ANY') {
      effectsToApply.push(...bonus.effects);
    }
  });

  return effectsToApply;
};
