import React, { useMemo, useState } from 'react';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, OrthographicCamera } from '@react-three/drei';
import type { CityBuilding, GraphicsQuality, TimeOfDay } from '@/core/types';
import { BUILDING_MAP } from '../data/buildings';
import { canPlaceBuilding, CITY_GRID_SIZE, getOrientedFootprint } from '../logic';
import { BuildingMesh } from './BuildingMeshes';
import { JapaneseNeighborhood } from './JapaneseNeighborhood';
import { EnvironmentEffects } from './EnvironmentEffects';

interface CitySceneProps {
  buildings: CityBuilding[];
  selectedBuildingType: string | null;
  placementRotation: number;
  movingBuildingId: string | null;
  selectedBuildingId: string | null;
  onSelectBuilding: (id: string | null) => void;
  onPlaceAt: (gridX: number, gridZ: number) => void;
  onMoveTo: (id: string, gridX: number, gridZ: number) => void;
  graphicsQuality: GraphicsQuality;
  fpsLimit: 30 | 60;
  ambientEffectsEnabled: boolean;
  timeOfDay: TimeOfDay;
  paused: boolean;
}

export const CityScene: React.FC<CitySceneProps> = ({
  buildings,
  selectedBuildingType,
  placementRotation,
  movingBuildingId,
  selectedBuildingId,
  onSelectBuilding,
  onPlaceAt,
  onMoveTo,
  graphicsQuality,
  fpsLimit,
  ambientEffectsEnabled,
  timeOfDay,
  paused,
}) => {
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);

  const phase: 'day' | 'sunset' | 'night' = useMemo(() => {
    if (timeOfDay !== 'auto') return timeOfDay;
    const h = new Date().getHours();
    if (h >= 6 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'sunset';
    return 'night';
  }, [timeOfDay]);

  const activePlacementDef = useMemo(() => {
    if (movingBuildingId) {
      const b = buildings.find((x) => x.id === movingBuildingId);
      return b ? BUILDING_MAP.get(b.buildingType) ?? null : null;
    }
    return selectedBuildingType ? BUILDING_MAP.get(selectedBuildingType) ?? null : null;
  }, [movingBuildingId, buildings, selectedBuildingType]);

  const activeFootprint = useMemo<[number, number]>(() => {
    if (!activePlacementDef) return [1, 1];
    return getOrientedFootprint(activePlacementDef.size, placementRotation);
  }, [activePlacementDef, placementRotation]);

  const hoverValid = useMemo(() => {
    if (!hoverCell || !activePlacementDef) return false;
    return canPlaceBuilding(
      buildings,
      hoverCell[0],
      hoverCell[1],
      activeFootprint[0],
      activeFootprint[1],
      movingBuildingId ?? undefined,
    );
  }, [hoverCell, activePlacementDef, buildings, activeFootprint, movingBuildingId]);

  const half = CITY_GRID_SIZE / 2;

  const worldToGrid = (pointX: number, pointZ: number): [number, number] => {
    const gx = Math.floor(pointX + half);
    const gz = Math.floor(pointZ + half);
    return [
      Math.max(0, Math.min(CITY_GRID_SIZE - 1, gx)),
      Math.max(0, Math.min(CITY_GRID_SIZE - 1, gz)),
    ];
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!activePlacementDef) return;
    setHoverCell(worldToGrid(e.point.x, e.point.z));
  };

  const handleGroundClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const [gx, gz] = worldToGrid(e.point.x, e.point.z);
    if (movingBuildingId) {
      onMoveTo(movingBuildingId, gx, gz);
      return;
    }
    if (selectedBuildingType) {
      onPlaceAt(gx, gz);
      return;
    }
    onSelectBuilding(null);
  };

  const dpr: [number, number] =
    graphicsQuality === 'low' ? [1, 1] : graphicsQuality === 'medium' ? [1, 1.5] : [1, 2];

  // Throttle continuous frameloop cleanly for 30 FPS / paused mode
  const frameloop = paused ? 'demand' : 'always';

  return (
    <Canvas
      shadows={graphicsQuality !== 'low'}
      dpr={dpr}
      frameloop={frameloop}
      gl={{ antialias: graphicsQuality !== 'low', powerPreference: 'default' }}
    >
      <OrthographicCamera makeDefault position={[18, 13, 20]} zoom={29} near={0.1} far={100} />
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minZoom={24}
        maxZoom={85}
        maxPolarAngle={Math.PI / 2.3}
        minPolarAngle={Math.PI / 6}
      />

      <EnvironmentEffects
        phase={phase}
        enabled={ambientEffectsEnabled && fpsLimit >= 30}
        quality={graphicsQuality}
        buildings={buildings}
        paused={paused}
      />

      <JapaneseNeighborhood />
      {/* Base Terrain Island */}
      <group>
        <mesh
          position={[0, -0.25, 0]}
          receiveShadow
          onPointerMove={handlePointerMove}
          onPointerOut={() => setHoverCell(null)}
          onClick={handleGroundClick}
        >
          <boxGeometry args={[CITY_GRID_SIZE, 0.5, CITY_GRID_SIZE]} />
          <meshToonMaterial color={phase === 'night' ? '#4d6b53' : '#bed29e'} />
        </mesh>
        <mesh position={[0, -0.65, 0]}>
          <boxGeometry args={[CITY_GRID_SIZE + 0.3, 0.3, CITY_GRID_SIZE + 0.3]} />
          <meshToonMaterial color="#7b6552" />
        </mesh>
        {activePlacementDef && <gridHelper args={[CITY_GRID_SIZE, CITY_GRID_SIZE, '#8fa587', '#a2b395']} position={[0, 0.005, 0]} />}
      </group>

      {/* Placed Buildings */}
      {buildings.map((b) => {
        const def = BUILDING_MAP.get(b.buildingType);
        const [fw, fd] = def ? getOrientedFootprint(def.size, b.rotation) : [1, 1];
        const wx = b.gridX - half + fw / 2;
        const wz = b.gridZ - half + fd / 2;
        const isMoving = b.id === movingBuildingId;
        if (isMoving) return null;

        return (
          <group
            key={b.id}
            position={[wx, 0, wz]}
            rotation={[0, (b.rotation * Math.PI) / 180, 0]}
            onClick={(e) => {
              e.stopPropagation();
              if (selectedBuildingType || movingBuildingId) return;
              onSelectBuilding(b.id);
            }}
          >
            <BuildingMesh
              buildingType={b.buildingType}
              level={b.level}
              isNight={phase === 'night'}
              selected={b.id === selectedBuildingId}
              animate={!paused}
            />
          </group>
        );
      })}

      {/* Ghost Placement Preview */}
      {activePlacementDef && hoverCell && (
        <group
          position={[
            hoverCell[0] - half + activeFootprint[0] / 2,
            0.02,
            hoverCell[1] - half + activeFootprint[1] / 2,
          ]}
          rotation={[0, (placementRotation * Math.PI) / 180, 0]}
        >
          <BuildingMesh
            buildingType={activePlacementDef.id}
            level={1}
            isNight={phase === 'night'}
            previewValid={hoverValid}
            animate={false}
          />
        </group>
      )}
    </Canvas>
  );
};
