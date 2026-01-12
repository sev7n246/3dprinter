'use client';

/**
 * 3D Model Viewer Component using React Three Fiber
 */

import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Grid } from '@react-three/drei';
import * as THREE from 'three';

interface ModelViewerProps {
  geometry: THREE.BufferGeometry | null;
  color?: string;
  scale?: number;
  showGrid?: boolean;
}

const Model: React.FC<{
  geometry: THREE.BufferGeometry;
  color: string;
  scale: number;
}> = ({ geometry, color, scale }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <mesh ref={meshRef} geometry={geometry} scale={scale / 100}>
      <meshStandardMaterial
        color={color}
        roughness={0.5}
        metalness={0.2}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export const ModelViewer: React.FC<ModelViewerProps> = ({
  geometry,
  color = '#f0a728',
  scale = 100,
  showGrid = true,
}) => {
  if (!geometry) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-neutral-100">
        <p className="text-neutral-500">Chưa có model để hiển thị</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-neutral-50">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />

        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          minDistance={1}
          maxDistance={50}
        />

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 10]} intensity={1} castShadow />
        <directionalLight position={[-10, -10, -10]} intensity={0.3} />

        <Suspense fallback={null}>
          <Model geometry={geometry} color={color} scale={scale} />
          {showGrid && (
            <Grid
              args={[20, 20]}
              cellSize={1}
              cellThickness={0.5}
              cellColor="#ccd5ea"
              sectionSize={5}
              sectionThickness={1}
              sectionColor="#849acd"
              fadeDistance={25}
              fadeStrength={1}
              position={[0, -2, 0]}
            />
          )}
          <Environment preset="studio" />
        </Suspense>
      </Canvas>
    </div>
  );
};
