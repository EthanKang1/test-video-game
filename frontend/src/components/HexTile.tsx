import React, { useRef, useState } from 'react';
import { Mesh, Vector3 } from 'three'; // Added Vector3
import { useFrame, useThree } from '@react-three/fiber'; // Added useThree
import type { HexState, TileDefinition } from '../types/gameTypes';
import { DEFAULT_VISUALS, getTileDefinition } from '../game/tileDefinitions';
import { getEcologyColor, axialToWorldPosition } from '../game/hexUtils';
import TileSprites from './TileSprites'; // Import the new TileSprites component

interface HexTileProps {
  hexState: HexState;
  position: [number, number, number]; // Keep position prop for HexGrid compatibility
  onClick?: () => void;
  onHover?: (hovered: boolean) => void; // Modified onHover signature
  isHovered?: boolean;
  canPlace?: boolean;
  previewTile?: TileDefinition | null;
  onTileHover: (hexState: HexState | null) => void; // Removed screenPosition
}

const HexTile: React.FC<HexTileProps> = ({
  hexState,
  onClick,
  onHover,
  isHovered = false,
  canPlace = false,
  previewTile = null,
  onTileHover, // New prop
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  position, // Destructure but ignore, as x,z coordinates are derived from axialToWorldPosition and y from height
}) => {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [seed] = useState(Math.random()); // Generate and store a seed for procedural randomness

  // Removed useThree as screenPosition is no longer needed

  // Get tile definition if it exists (hoisted for use outside getVisualProps)
  const tileDefinition = getTileDefinition(hexState.type);

  // Determine visual properties based on hex state
  const getVisualProps = () => {
    // If showing a preview tile
    if (previewTile && canPlace) {
      return {
        color: '#FFFFFF', // Make preview tile whiter
        height: previewTile.visuals.height || 0.2, // Use existing height or default
        opacity: 0.3, // Highly translucent for preview
      };
    }

    if (tileDefinition) {
      return {
        color: tileDefinition.visuals.color,
        height: tileDefinition.visuals.height || 0.2,
        opacity: 1,
      };
    }

    // Default visuals for EMPTY and LAND
    if (hexState.type === 'EMPTY') {
      return {
        color: canPlace ? '#FFFFFF' : '#666666', // White for clickable, dark grey for non-clickable
        height: DEFAULT_VISUALS.EMPTY.height,
        opacity: canPlace ? 0.3 : 1, // Highly translucent for clickable
      };
    }

    if (hexState.type === 'LAND') {
      const ecology = hexState.properties.ECOLOGY || 0;
      return {
        color: getEcologyColor(ecology),
        height: DEFAULT_VISUALS.LAND.height + (ecology * 0.01), // Slight height variation based on ecology
        opacity: 1,
      };
    }

    // Fallback
    return {
      color: '#CCCCCC',
      height: 0.1,
      opacity: 1,
    };
  };

  const { color, height, opacity } = getVisualProps();

  // Convert axial coordinates to proper hexagonal world position
  const hexRadius = 0.45;
  const [x, , z] = axialToWorldPosition(hexState.q, hexState.r, hexRadius);
  // All hexes should have their bottom at Y=0, so the mesh's Y position is half its height
  const worldPosition: [number, number, number] = [x, height / 2, z];

  // Hover animation
  useFrame(() => {
    if (meshRef.current) {
      const targetY = hovered || isHovered ? height + 0.05 : height;
      meshRef.current.scale.y = meshRef.current.scale.y + (targetY / height - meshRef.current.scale.y) * 0.1;
    }
  });

  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (onClick) {
      onClick();
    }
  };

  const handlePointerOver = (event: React.PointerEvent) => {
    event.stopPropagation();
    setHovered(true);
    
    if (onHover) {
      onHover(true);
    }
    if (onTileHover && tileDefinition) { // Only call onTileHover for actual tiles, not empty
      onTileHover(hexState);
    }
  };

  const handlePointerOut = (event: React.PointerEvent) => {
    event.stopPropagation();
    setHovered(false);
    if (onHover) {
      onHover(false);
    }
    if (onTileHover) {
      onTileHover(null); // Clear hovered tile info
    }
  };

  return (
    <mesh
      ref={meshRef}
      position={worldPosition}
      rotation={[0, Math.PI / 6, 0]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Hexagonal cylinder geometry */}
      <cylinderGeometry args={[0.45, 0.45, height, 6]} />
      <meshStandardMaterial
        color={color}
        transparent={opacity < 1}
        opacity={opacity}
        roughness={0.7}
        metalness={0.1}
      />

      {/* Render procedural and/or fixed sprites */}
      {tileDefinition && (tileDefinition.visuals.proceduralSprites || tileDefinition.visuals.fixedSprites) && (
        <TileSprites
          baseTileHeight={height}
          proceduralConfigs={tileDefinition.visuals.proceduralSprites}
          fixedConfigs={tileDefinition.visuals.fixedSprites}
          seed={seed} // Pass the seed to TileSprites
        />
      )}
      
      {/* Highlight ring for hoverable tiles */}
      {(hovered || isHovered) && canPlace && (
        <mesh position={[0, height / 2 + 0.01, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 3]}>
          <ringGeometry args={[0.45, 0.5, 6]} />
          <meshBasicMaterial color="#FFFF00" transparent opacity={0.8} />
        </mesh>
      )}
    </mesh>
  );
};

export default HexTile;
