import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CityBuilding, GraphicsQuality } from '@/core/types';
import { CITY_GRID_SIZE } from '../logic';

interface EnvironmentEffectsProps {
  phase: 'day' | 'sunset' | 'night';
  enabled: boolean;
  quality: GraphicsQuality;
  buildings: CityBuilding[];
  paused: boolean;
}

export const EnvironmentEffects: React.FC<EnvironmentEffectsProps> = ({
  phase,
  enabled,
  quality,
  buildings,
  paused,
}) => {
  const cloudsRef = useRef<THREE.Group>(null);
  const petalsRef = useRef<THREE.InstancedMesh>(null);
  const carsRef = useRef<THREE.InstancedMesh>(null);

  const petalCount = quality === 'low' ? 0 : quality === 'medium' ? 36 : 75;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const petalSeeds = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => ({
        x: ((i * 73) % 16) - 8,
        y: 1 + ((i * 37) % 6),
        z: ((i * 53) % 16) - 8,
        speed: 0.4 + (i % 5) * 0.15,
        phase: i * 0.7,
      })),
    [],
  );

  const roadTiles = useMemo(
    () => buildings.filter((b) => b.buildingType === 'road_tile'),
    [buildings],
  );

  useFrame((state, delta) => {
    if (paused || !enabled) return;
    const t = state.clock.elapsedTime;

    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        child.position.x += delta * (0.22 + idx * 0.05);
        if (child.position.x > 13) child.position.x = -13;
      });
    }

    if (petalsRef.current && petalCount > 0) {
      for (let i = 0; i < petalCount; i++) {
        const s = petalSeeds[i];
        const y = ((s.y - t * s.speed) % 6 + 6) % 6 + 0.2;
        const x = s.x + Math.sin(t * 0.9 + s.phase) * 0.6;
        const z = s.z + Math.cos(t * 0.7 + s.phase) * 0.5;
        dummy.position.set(x, y, z);
        dummy.rotation.set(t + s.phase, t * 0.8, s.phase);
        dummy.scale.setScalar(0.08);
        dummy.updateMatrix();
        petalsRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (carsRef.current && roadTiles.length > 0) {
      const carCount = Math.min(4, roadTiles.length);
      const half = CITY_GRID_SIZE / 2;
      for (let i = 0; i < carCount; i++) {
        const idx = Math.floor((t * 0.7 + i * 2) % roadTiles.length);
        const tile = roadTiles[idx];
        const nextTile = roadTiles[(idx + 1) % roadTiles.length];
        const frac = (t * 0.7 + i * 2) % 1;
        const wx = THREE.MathUtils.lerp(tile.gridX - half + 0.5, nextTile.gridX - half + 0.5, frac);
        const wz = THREE.MathUtils.lerp(tile.gridZ - half + 0.5, nextTile.gridZ - half + 0.5, frac);
        dummy.position.set(wx, 0.14, wz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.26, 0.14, 0.16);
        dummy.updateMatrix();
        carsRef.current.setMatrixAt(i, dummy.matrix);
      }
      carsRef.current.count = carCount;
      carsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const lightConfig = useMemo(() => {
    if (phase === 'night') {
      return {
        bg: '#455b78',
        ambient: '#5a6b99',
        ambientInt: 1.25,
        sunColor: '#9db4ff',
        sunInt: 0.75,
      };
    }
    if (phase === 'sunset') {
      return {
        bg: '#3f2e3e',
        ambient: '#f4a261',
        ambientInt: 0.75,
        sunColor: '#ff9e6d',
        sunInt: 1.25,
      };
    }
    return {
      bg: '#b8dfee',
      ambient: '#fff8ec',
      ambientInt: 0.85,
      sunColor: '#fff5e0',
      sunInt: 1.35,
    };
  }, [phase]);

  return (
    <>
      <color attach="background" args={[lightConfig.bg]} />
      <fog attach="fog" args={[lightConfig.bg, 48, 100]} />
      <hemisphereLight args={['#dff4ff', '#8b956b', 0.7]} />
      <ambientLight color={lightConfig.ambient} intensity={lightConfig.ambientInt} />
      <directionalLight
        position={[12, 18, 10]}
        color={lightConfig.sunColor}
        intensity={lightConfig.sunInt}
        castShadow={quality !== 'low'}
        shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-normalBias={0.04}
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
      />

      {enabled && (
        <>
          <group ref={cloudsRef}>
            {[-7, 0, 6].map((x, idx) => (
              <group key={idx} position={[x, 6 + idx * 0.6, -17 - idx * 2]}>
                <mesh>
                  <sphereGeometry args={[0.9, 8, 8]} />
                  <meshToonMaterial color={phase === 'night' ? '#3a425e' : '#ffffff'} transparent opacity={0.85} />
                </mesh>
                <mesh position={[0.7, -0.1, 0]}>
                  <sphereGeometry args={[0.65, 8, 8]} />
                  <meshToonMaterial color={phase === 'night' ? '#3a425e' : '#ffffff'} transparent opacity={0.85} />
                </mesh>
              </group>
            ))}
          </group>

          {petalCount > 0 && (
            <instancedMesh ref={petalsRef} args={[undefined, undefined, petalCount]}>
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial color="#f7b7c5" side={THREE.DoubleSide} />
            </instancedMesh>
          )}

          {roadTiles.length > 0 && (
            <instancedMesh ref={carsRef} args={[undefined, undefined, 4]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshToonMaterial color="#D4AF72" />
            </instancedMesh>
          )}
        </>
      )}
    </>
  );
};
