import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { JapaneseHouse } from './JapaneseNeighborhood';
import { BUILDING_MAP } from '../data/buildings';

interface BuildingMeshProps {
  buildingType: string;
  level: number;
  isNight: boolean;
  selected?: boolean;
  previewValid?: boolean | null;
  animate?: boolean;
}

const ToonMat: React.FC<{
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
}> = ({ color, emissive, emissiveIntensity = 0, transparent, opacity = 1 }) => (
  <meshToonMaterial
    color={color}
    emissive={emissive ?? '#000000'}
    emissiveIntensity={emissiveIntensity}
    transparent={transparent}
    opacity={opacity}
  />
);

export const BuildingMesh: React.FC<BuildingMeshProps> = ({
  buildingType,
  level,
  isNight,
  selected = false,
  previewValid = null,
  animate = true,
}) => {
  const rotorRef = useRef<THREE.Group>(null);
  const treeTopRef = useRef<THREE.Group>(null);
  const def = BUILDING_MAP.get(buildingType);
  const w = def?.size[0] ?? 1;
  const d = def?.size[1] ?? 1;

  useFrame((_, delta) => {
    if (!animate) return;
    if (rotorRef.current) {
      rotorRef.current.rotation.z += delta * 1.8;
    }
    if (treeTopRef.current) {
      treeTopRef.current.rotation.z = Math.sin(performance.now() * 0.0016) * 0.04;
    }
  });

  const tint = previewValid === true ? '#43B581' : previewValid === false ? '#E57373' : null;
  const c = (base: string) => tint ?? base;
  const glow = isNight ? '#ffd98e' : '#000000';
  const glowInt = isNight ? 0.65 : 0;

  const renderBody = () => {
    if (buildingType === 'machiya_house' && previewValid === null) return <JapaneseHouse level={level}/>;
    switch (buildingType) {
      case 'road_tile':
        return (
          <group>
            <mesh position={[0, 0.03, 0]} receiveShadow>
              <boxGeometry args={[0.98, 0.06, 0.98]} />
              <ToonMat color={c('#6d7380')} />
            </mesh>
            <mesh position={[0, 0.065, 0]}>
              <boxGeometry args={[0.1, 0.01, 0.55]} />
              <ToonMat color={c('#f5f3ee')} />
            </mesh>
          </group>
        );

      case 'sakura_tree':
        return (
          <group>
            <mesh position={[0, 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.11, 0.5, 6]} />
              <ToonMat color={c('#6e4e3a')} />
            </mesh>
            <group ref={treeTopRef} position={[0, 0.62, 0]}>
              <mesh castShadow>
                <dodecahedronGeometry args={[0.34, 0]} />
                <ToonMat color={c('#f7b7c5')} />
              </mesh>
              <mesh position={[0.18, -0.05, 0.12]} castShadow>
                <dodecahedronGeometry args={[0.2, 0]} />
                <ToonMat color={c('#fad0da')} />
              </mesh>
              <mesh position={[-0.16, 0.06, -0.1]} castShadow>
                <dodecahedronGeometry args={[0.18, 0]} />
                <ToonMat color={c('#f39eb4')} />
              </mesh>
            </group>
          </group>
        );

      case 'street_lantern':
        return (
          <group>
            <mesh position={[0, 0.06, 0]}>
              <boxGeometry args={[0.24, 0.12, 0.24]} />
              <ToonMat color={c('#8b909a')} />
            </mesh>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.05, 0.5, 6]} />
              <ToonMat color={c('#393d47')} />
            </mesh>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[0.18, 0.22, 0.18]} />
              <ToonMat
                color={c('#fff1c9')}
                emissive={isNight ? '#ffcb6b' : '#f3d27a'}
                emissiveIntensity={isNight ? 1.4 : 0.25}
              />
            </mesh>
            <mesh position={[0, 0.8, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[0.2, 0.12, 4]} />
              <ToonMat color={c('#2d313a')} />
            </mesh>
          </group>
        );

      case 'machiya_house':
      case 'mansion_apartment': {
        const isApt = buildingType === 'mansion_apartment';
        const floors = isApt ? 2 + Math.min(2, level - 1) : 1 + (level > 1 ? 1 : 0);
        const h = floors * 0.42;
        return (
          <group>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.78, h, 0.72]} />
              <ToonMat color={c(isApt ? '#e9dfd0' : '#f2eadc')} />
            </mesh>
            {/* Dark timber beams */}
            <mesh position={[0, h * 0.5, 0.365]}>
              <boxGeometry args={[0.79, 0.06, 0.02]} />
              <ToonMat color={c('#594436')} />
            </mesh>
            {/* Warm window */}
            <mesh position={[0, h * 0.45, 0.368]}>
              <boxGeometry args={[0.26, 0.18, 0.02]} />
              <ToonMat color={c('#ffe5a3')} emissive={glow} emissiveIntensity={glowInt} />
            </mesh>
            {/* Japanese pitched roof */}
            <mesh position={[0, h + 0.18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.64, 0.38, 4]} />
              <ToonMat color={c(isApt ? '#5a6b82' : '#4a5260')} />
            </mesh>
          </group>
        );
      }

      case 'konbini':
      case 'matcha_cafe': {
        const isCafe = buildingType === 'matcha_cafe';
        return (
          <group>
            <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.84, 0.68, 0.78]} />
              <ToonMat color={c(isCafe ? '#ebe4d1' : '#f7f7f5')} />
            </mesh>
            {/* Striped awning */}
            <mesh position={[0, 0.44, 0.43]} rotation={[0.3, 0, 0]}>
              <boxGeometry args={[0.82, 0.06, 0.2]} />
              <ToonMat color={c(isCafe ? '#6aa876' : '#5aa6e8')} />
            </mesh>
            {/* Glowing storefront sign */}
            <mesh position={[0, 0.63, 0.4]}>
              <boxGeometry args={[0.72, 0.12, 0.04]} />
              <ToonMat
                color={c(isCafe ? '#88c999' : '#7cc6fe')}
                emissive={isNight ? (isCafe ? '#88c999' : '#7cc6fe') : '#000000'}
                emissiveIntensity={isNight ? 0.7 : 0}
              />
            </mesh>
          </group>
        );
      }

      case 'solar_microgrid':
        return (
          <group>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[0.85, 0.16, 0.85]} />
              <ToonMat color={c('#c8cdd6')} />
            </mesh>
            {[-0.2, 0.2].map((x) => (
              <mesh key={x} position={[x, 0.28, 0]} rotation={[-0.45, 0, 0]} castShadow>
                <boxGeometry args={[0.32, 0.04, 0.56]} />
                <ToonMat color={c('#3b6bb5')} />
              </mesh>
            ))}
          </group>
        );

      case 'water_tower':
        return (
          <group>
            <mesh position={[0, 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.2, 0.6, 8]} />
              <ToonMat color={c('#8f97a3')} />
            </mesh>
            <mesh position={[0, 0.75, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.36, 12]} />
              <ToonMat color={c('#74c0fc')} />
            </mesh>
            <mesh position={[0, 0.99, 0]}>
              <coneGeometry args={[0.3, 0.14, 12]} />
              <ToonMat color={c('#e8ecf2')} />
            </mesh>
          </group>
        );

      case 'wind_turbine':
        return (
          <group>
            <mesh position={[0, 0.55, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.09, 1.1, 8]} />
              <ToonMat color={c('#eef1f6')} />
            </mesh>
            <group ref={rotorRef} position={[0, 1.05, 0.08]}>
              {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
                <group key={i} rotation={[0, 0, ang]}>
                  <mesh position={[0, 0.22, 0]}>
                    <boxGeometry args={[0.05, 0.44, 0.02]} />
                    <ToonMat color={c('#d4af72')} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        );

      case 'torii_shrine':
        return (
          <group>
            <mesh position={[-0.24, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.06, 0.84, 8]} />
              <ToonMat color={c('#e05a47')} />
            </mesh>
            <mesh position={[0.24, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.06, 0.84, 8]} />
              <ToonMat color={c('#e05a47')} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[0.7, 0.07, 0.08]} />
              <ToonMat color={c('#e05a47')} />
            </mesh>
            <mesh position={[0, 0.88, 0]} castShadow>
              <boxGeometry args={[0.88, 0.09, 0.14]} />
              <ToonMat color={c('#c84433')} />
            </mesh>
          </group>
        );

      case 'koi_pond':
        return (
          <group>
            <mesh position={[0, 0.05, 0]} receiveShadow>
              <boxGeometry args={[0.9, 0.1, 0.9]} />
              <ToonMat color={c('#7ec4cf')} />
            </mesh>
            <mesh position={[0, 0.14, 0]} rotation={[0, 0.2, 0]} castShadow>
              <boxGeometry args={[0.68, 0.06, 0.22]} />
              <ToonMat color={c('#c85a48')} />
            </mesh>
          </group>
        );

      case 'bamboo_park':
        return (
          <group>
            <mesh position={[0, 0.04, 0]} receiveShadow>
              <boxGeometry args={[w * 0.94, 0.08, d * 0.94]} />
              <ToonMat color={c('#81c784')} />
            </mesh>
            {[-0.55, -0.2, 0.2, 0.55].map((x, idx) => (
              <mesh key={idx} position={[x, 0.45 + (idx % 2) * 0.1, (idx % 2 === 0 ? -0.18 : 0.18)]} castShadow>
                <cylinderGeometry args={[0.04, 0.05, 0.85, 6]} />
                <ToonMat color={c('#4caf50')} />
              </mesh>
            ))}
          </group>
        );

      case 'kogane_tower':
        return (
          <group>
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[1.5, 0.5, 1.5]} />
              <ToonMat color={c('#2d323e')} />
            </mesh>
            <mesh position={[0, 1.25, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.45, 1.6, 8]} />
              <ToonMat color={c('#d4af72')} emissive={glow} emissiveIntensity={isNight ? 0.55 : 0.1} />
            </mesh>
            <mesh position={[0, 1.7, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 0.18, 12]} />
              <ToonMat color={c('#fff0c2')} emissive="#ffd479" emissiveIntensity={isNight ? 1.1 : 0.3} />
            </mesh>
            <mesh position={[0, 2.3, 0]}>
              <cylinderGeometry args={[0.02, 0.05, 0.6, 6]} />
              <ToonMat color={c('#f5f3ee')} />
            </mesh>
          </group>
        );

      default: {
        // Multi-purpose stylish Japanese civic/commercial architecture scaled by footprint & level
        const width = w * 0.84;
        const depth = d * 0.84;
        const height = (0.55 + Math.min(2, level - 1) * 0.24) * (w > 1 || d > 1 ? 1.25 : 1);
        const accent = def?.accentColor ?? '#D4AF72';
        return (
          <group>
            <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[width, height, depth]} />
              <ToonMat color={c('#f0ebe1')} />
            </mesh>
            <mesh position={[0, height + 0.05, 0]} castShadow>
              <boxGeometry args={[width + 0.08, 0.1, depth + 0.08]} />
              <ToonMat color={c(accent)} />
            </mesh>
            {/* Glowing window strip */}
            <mesh position={[0, height * 0.55, depth / 2 + 0.01]}>
              <boxGeometry args={[width * 0.7, height * 0.28, 0.02]} />
              <ToonMat color={c('#ffe5a3')} emissive={glow} emissiveIntensity={glowInt} />
            </mesh>
            {level > 1 && (
              <mesh position={[0, height + 0.22, 0]} castShadow>
                <boxGeometry args={[width * 0.55, 0.24, depth * 0.55]} />
                <ToonMat color={c(accent)} />
              </mesh>
            )}
          </group>
        );
      }
    }
  };

  return (
    <group>
      {renderBody()}
      {selected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42 * Math.max(w, d), 0.5 * Math.max(w, d), 24]} />
          <meshBasicMaterial color="#D4AF72" />
        </mesh>
      )}
    </group>
  );
};
