import React, { useMemo } from 'react';
import { Vector3 } from 'three';
import type { SpriteConfig, ProceduralSpriteConfig, SpriteType } from '../types/gameTypes';

interface TileSpritesProps {
  baseTileHeight: number;
  proceduralConfigs?: ProceduralSpriteConfig[];
  fixedConfigs?: SpriteConfig[];
  seed: number; // Add seed to props
}

// Simple seeded pseudo-random number generator
const createSeededRandom = (seed: number) => {
  let _seed = seed % 2147483647;
  if (_seed <= 0) _seed += 2147483646;

  return () => (_seed = (_seed * 16807) % 2147483647) / 2147483647;
};

const TileSprites: React.FC<TileSpritesProps> = ({
  baseTileHeight,
  proceduralConfigs = [],
  fixedConfigs = [],
  seed,
}) => {
  const basePosition = new Vector3(0, baseTileHeight / 2, 0); // Group origin at tile center

  // Memoize generated sprites to maintain consistency across renders
  const generatedSprites = useMemo(() => {
    const random = createSeededRandom(seed);
    const getRandomValue = (min: number, max: number) => random() * (max - min) + min;

    const sprites: JSX.Element[] = [];

    // Generate procedural sprites
    proceduralConfigs.forEach((config, configIndex) => {
      const count = Math.floor(getRandomValue(config.count.min, config.count.max + 1));
      for (let i = 0; i < count; i++) {
        const scale = getRandomValue(config.scale.min, config.scale.max);
        const positionOffsetX = getRandomValue(-config.positionVariance, config.positionVariance);
        const positionOffsetZ = getRandomValue(-config.positionVariance, config.positionVariance);
        const rotationY = getRandomValue(0, config.rotationVariance);

        const position = new Vector3(
          basePosition.x + positionOffsetX,
          basePosition.y,
          basePosition.z + positionOffsetZ
        );

        sprites.push(
          <group
            key={`procedural-${configIndex}-${i}`}
            position={position}
            rotation={[0, rotationY, 0]}
            scale={[scale, scale, scale]}
          >
            {renderSpriteType(config.spriteType)}
          </group>
        );
      }
    });

    // Render fixed sprites
    fixedConfigs.forEach((config, index) => {
      const position = new Vector3(
        basePosition.x + (config.positionOffset ? config.positionOffset[0] : 0),
        basePosition.y + (config.positionOffset ? config.positionOffset[1] : 0),
        basePosition.z + (config.positionOffset ? config.positionOffset[2] : 0)
      );
      sprites.push(
        <group
          key={`fixed-${index}`}
          position={position}
          rotation={config.rotation || [0, 0, 0]}
          scale={config.scale || [1, 1, 1]}
        >
          {renderSpriteType(config.type)}
        </group>
      );
    });

    return sprites;
  }, [baseTileHeight, proceduralConfigs, fixedConfigs, seed]); // Regenerate if configs or seed change

  return <>{generatedSprites}</>;
};

// Helper function to render different sprite types
const renderSpriteType = (type: SpriteType) => {
  // Define basic shapes and colors for each sprite type
  switch (type) {
    case 'tree_pine':
      return (
        <group>
          {/* Trunk */}
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.12, 0.6, 0.12]} />
            <meshStandardMaterial color="#8B4513" /> {/* SaddleBrown */}
          </mesh>
          {/* Canopy */}
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[0.3, 0.9, 8]} />
            <meshStandardMaterial color="#228B22" /> {/* ForestGreen */}
          </mesh>
        </group>
      );
    case 'tree_oak':
      return (
        <group>
          {/* Trunk */}
          <mesh position={[0, 0.275, 0]}>
            <boxGeometry args={[0.15, 0.45, 0.15]} />
            <meshStandardMaterial color="#A0522D" /> {/* Sienna */}
          </mesh>
          {/* Foliage */}
          <mesh position={[0, 0.725, 0]}>
            <sphereGeometry args={[0.45, 16, 16]} />
            <meshStandardMaterial color="#32CD32" /> {/* LimeGreen */}
          </mesh>
        </group>
      );
    case 'rock_small':
      return (
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.15, 8, 8]} />
          <meshStandardMaterial color="#808080" /> {/* Gray */}
        </mesh>
      );
    case 'rock_large':
      return (
        <mesh position={[0, 0.1625, 0]}>
          <boxGeometry args={[0.3, 0.225, 0.3]} />
          <meshStandardMaterial color="#696969" /> {/* DimGray */}
        </mesh>
      );
    case 'building_residential':
      return (
        <group>
          {/* Base */}
          <mesh position={[0, 0.275, 0]}>
            <boxGeometry args={[0.45, 0.45, 0.45]} />
            <meshStandardMaterial color="#D3D3D3" /> {/* LightGray */}
          </mesh>
          {/* Roof */}
          <mesh position={[0, 0.6125, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.375, 0.225, 4]} />
            <meshStandardMaterial color="#B22222" /> {/* FireBrick */}
          </mesh>
        </group>
      );
    case 'building_commercial':
      return (
        <mesh position={[0, 0.1, 0]}> {/* Adjusted position to be closer to the base */}
          <boxGeometry args={[0.2, 0.2, 0.2]} /> {/* Reduced base size */}
          <meshStandardMaterial color="#708090" /> {/* SlateGray */}
        </mesh>
      );
    case 'water_puddle':
      return (
        <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3, 16]} />
          <meshBasicMaterial color="#4A90E2" transparent opacity={0.7} /> {/* Blue */}
        </mesh>
      );
    case 'dirt_mound':
      return (
        <mesh position={[0, 0.1, 0]}> {/* Lower the dirt mound slightly */}
          <sphereGeometry args={[0.1, 8, 8]} /> {/* Make it a bit smaller */}
          <meshStandardMaterial color="#A0522D" /> {/* Sienna */}
        </mesh>
      );
    case 'wheat_stalk':
      return (
        <group>
          {/* Main stalk */}
          <mesh position={[0, 0.15, 0]} rotation={[0, 0, Math.PI / 16]}> {/* Slight tilt */}
            <cylinderGeometry args={[0.02, 0.03, 0.3, 4]} />
            <meshStandardMaterial color="#DAA520" /> {/* Goldenrod */}
          </mesh>
          {/* Wheat head */}
          <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 8, 0, 0]}> {/* Tilted head */}
            <coneGeometry args={[0.05, 0.1, 4]} />
            <meshStandardMaterial color="#FFD700" /> {/* Gold */}
          </mesh>
        </group>
      );
    case 'mountain_peak':
      return (
        <mesh position={[0, 0.45, 0]}> {/* Adjusted position for a mountain peak */}
          <coneGeometry args={[0.4, 0.9, 6]} /> {/* Simple cone for a mountain shape */}
          <meshStandardMaterial color="#808080" /> {/* Gray */}
        </mesh>
      );
    case 'animal_rabbit':
      return (
        <group>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.1, 0.1, 0.15]} />
            <meshStandardMaterial color="#A9A9A9" /> {/* DarkGray */}
          </mesh>
          <mesh position={[0, 0.17, 0.05]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color="#A9A9A9" /> {/* DarkGray */}
          </mesh>
        </group>
      );
    case 'animal_deer':
      return (
        <group>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.2, 0.3, 0.2]} />
            <meshStandardMaterial color="#8B4513" /> {/* SaddleBrown */}
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.1, 0.15, 0.1]} />
            <meshStandardMaterial color="#8B4513" /> {/* SaddleBrown */}
          </mesh>
        </group>
      );
    case 'animal_fox':
      return (
        <group>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.12, 0.14, 0.2]} />
            <meshStandardMaterial color="#FF4500" /> {/* OrangeRed */}
          </mesh>
          <mesh position={[0, 0.2, 0.07]}>
            <coneGeometry args={[0.07, 0.1, 4]} />
            <meshStandardMaterial color="#FF4500" /> {/* OrangeRed */}
          </mesh>
        </group>
      );
    case 'grass_blade':
      return (
        <mesh position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 8]}> {/* Slight tilt for natural look */}
          <planeGeometry args={[0.05, 0.2]} /> {/* Thin plane for a grass blade */}
          <meshStandardMaterial color="#558B2F" side={2} /> {/* Darker green, render both sides */}
        </mesh>
      );
    default:
      return null;
  }
};

export default TileSprites;
