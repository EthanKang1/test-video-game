import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { TileDefinition } from '../types/gameTypes';

interface TilePreview3DProps {
  currentTile: TileDefinition | null;
  nextTile: TileDefinition | null;
  tilesRemaining: number;
}

// 3D Tile Component
const Tile3D: React.FC<{
  color: string;
  position: [number, number, number];
  isActive?: boolean;
  opacity?: number;
}> = ({ color, position, isActive = false, opacity = 1 }) => {
  return (
    <group position={position}>
      {/* Hexagonal tile base - thick for sandwich stacking */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.7, 0.3, 6]} />
        <meshStandardMaterial 
          color={color} 
          opacity={opacity}
          transparent={opacity < 1}
          emissive={isActive ? color : '#000000'}
          emissiveIntensity={isActive ? 0.15 : 0}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>
      
      {/* Top surface with slight bevel */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.65, 0.7, 0.02, 6]} />
        <meshStandardMaterial 
          color="#ffffff" 
          opacity={isActive ? 0.4 : 0.2}
          transparent 
          roughness={0.1}
        />
      </mesh>
      
      {/* Bottom shadow/edge */}
      <mesh position={[0, -0.16, 0]}>
        <cylinderGeometry args={[0.7, 0.65, 0.02, 6]} />
        <meshStandardMaterial 
          color="#000000" 
          opacity={0.3}
          transparent 
        />
      </mesh>
      
      {/* Glowing border for active tile */}
      {isActive && (
        <mesh>
          <cylinderGeometry args={[0.75, 0.75, 0.35, 6]} />
          <meshBasicMaterial 
            color="#ffffff"
            wireframe
            opacity={0.6}
            transparent
          />
        </mesh>
      )}
    </group>
  );
};

const TilePreview3D: React.FC<TilePreview3DProps> = ({
  currentTile,
  nextTile,
  tilesRemaining,
}) => {
  return (
    <div className="tile-preview-3d">
      <div className="tile-preview-canvas">
        <Canvas
          camera={{ position: [1.5, 1.8, 1.5], fov: 50 }}
          style={{ width: '100%', height: '100%' }}
        >
          {/* Lighting focused on the top tile */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[1, 2, 1]}
            intensity={1.2}
            castShadow
            target-position={[0, 0, 0]}
          />
          <pointLight position={[-1, 2, -1]} intensity={0.4} />
          
          {/* Camera controls - fixed center on top tile */}
          <OrbitControls 
            enablePan={false}
            enableZoom={false}
            enableRotate={true}
            autoRotate={true}
            autoRotateSpeed={1}
            target={[0, 0, 0]}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 4}
          />
          
          {/* Current tile (centered at origin) */}
          {currentTile && (
            <Tile3D
              color={currentTile.visuals.color}
              position={[0, 0, 0]}
              isActive={true}
              opacity={1}
            />
          )}
          
          {/* Next tile (directly below) */}
          {nextTile && (
            <Tile3D
              color={nextTile.visuals.color}
              position={[0, -0.4, 0]}
              isActive={false}
              opacity={0.9}
            />
          )}
          
          {/* Stack of upcoming tiles (further below, may fall out of view) */}
          {Array.from({ length: Math.min(4, tilesRemaining - 2) }, (_, i) => (
            <Tile3D
              key={i}
              color="#666666"
              position={[0, -0.8 - (i * 0.4), 0]}
              isActive={false}
              opacity={0.6 - (i * 0.1)}
            />
          ))}
          
          {/* Base platform */}
          <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.2, 1.2, 0.05, 8]} />
            <meshStandardMaterial color="#333333" opacity={0.3} transparent />
          </mesh>
        </Canvas>
      </div>
      
      {/* Tile info overlay */}
      <div className="tile-info-overlay">
        <div className="tiles-remaining-info">
          <div className="tiles-count">{tilesRemaining}</div>
          <div className="tiles-label">tiles left</div>
        </div>
      </div>
    </div>
  );
};

export default TilePreview3D;
