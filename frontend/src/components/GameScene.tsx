import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { GameState, TileDefinition, HexState } from '../types/gameTypes'; // Added HexState
import HexGrid from './HexGrid';

interface GameSceneProps {
  gameState: GameState;
  onHexClick: (q: number, r: number) => void;
  selectedTile: TileDefinition | null;
  onTileHover: (hexState: HexState | null) => void; // Removed screenPosition
}

const GameScene: React.FC<GameSceneProps> = ({
  gameState,
  onHexClick,
  selectedTile,
  onTileHover, // Destructure new prop
}) => {
  return (
    <Canvas
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [0, 10, 6] }} /* Start zoomed in a bit more */
    >
      {/* Lighting optimized for hex grid */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 10, 5]}
        intensity={1.0}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-10, 10, -10]} intensity={0.3} />
      
      {/* Camera Controls - optimized for overhead strategy view */}
      <OrbitControls 
        enablePan={true} 
        enableZoom={true} 
        enableRotate={true}
        maxPolarAngle={Math.PI / 2} // Prevent camera from going below ground
        minDistance={1} /* Allow zooming in much closer */
        maxDistance={20}
      />
      
      {/* EcoHex Hexagonal Grid */}
      <HexGrid
        gameState={gameState}
        onHexClick={onHexClick}
        selectedTile={selectedTile}
        onTileHover={onTileHover} // Pass down the prop
      />
      
      {/* Ground plane - subtle and larger for the hex grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#2F4F2F" opacity={0} transparent />
      </mesh>
    </Canvas>
  );
};

export default GameScene;
