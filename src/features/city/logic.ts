import type { CityBuilding, CityState } from '@/core/types';
import { BUILDING_MAP, type CityMetrics } from './data/buildings';
import { CHAPTERS, type ChapterDefinition } from './data/chapters';

export const CITY_GRID_SIZE = 16;

export function getOrientedFootprint(
  size: [number, number],
  rotation: number,
): [number, number] {
  const normalized = ((rotation % 360) + 360) % 360;
  if (normalized === 90 || normalized === 270) {
    return [size[1], size[0]];
  }
  return size;
}

export function canPlaceBuilding(
  buildings: CityBuilding[],
  gridX: number,
  gridZ: number,
  footprintW: number,
  footprintD: number,
  ignoreId?: string,
): boolean {
  if (
    gridX < 0 ||
    gridZ < 0 ||
    gridX + footprintW > CITY_GRID_SIZE ||
    gridZ + footprintD > CITY_GRID_SIZE
  ) {
    return false;
  }

  for (const b of buildings) {
    if (ignoreId && b.id === ignoreId) continue;
    const def = BUILDING_MAP.get(b.buildingType);
    const [bw, bd] = def ? getOrientedFootprint(def.size, b.rotation) : [1, 1];
    const overlapX = gridX < b.gridX + bw && gridX + footprintW > b.gridX;
    const overlapZ = gridZ < b.gridZ + bd && gridZ + footprintD > b.gridZ;
    if (overlapX && overlapZ) return false;
  }

  return true;
}

export function getUpgradeCost(buildingType: string, currentLevel: number) {
  const def = BUILDING_MAP.get(buildingType);
  if (!def) return { energy: 10, coins: 50 };
  const mult = currentLevel + 1;
  return {
    energy: Math.round(def.costEnergy * 0.7 * mult),
    coins: Math.round(def.costCoins * 0.7 * mult),
  };
}

export function calculateCityMetrics(buildings: CityBuilding[]): CityMetrics {
  const totals: CityMetrics = {
    population: 0,
    happiness: 0,
    education: 0,
    health: 0,
    environment: 0,
    power: 0,
    water: 0,
    infrastructure: 0,
  };

  for (const b of buildings) {
    const def = BUILDING_MAP.get(b.buildingType);
    if (!def) continue;
    const levelScale = 1 + (b.level - 1) * 0.45;
    totals.population += Math.round(def.metrics.population * levelScale);
    totals.happiness += Math.round(def.metrics.happiness * levelScale);
    totals.education += Math.round(def.metrics.education * levelScale);
    totals.health += Math.round(def.metrics.health * levelScale);
    totals.environment += Math.round(def.metrics.environment * levelScale);
    totals.power += Math.round(def.metrics.power * (def.metrics.power > 0 ? levelScale : 1));
    totals.water += Math.round(def.metrics.water * (def.metrics.water > 0 ? levelScale : 1));
    totals.infrastructure += Math.round(def.metrics.infrastructure * levelScale);
  }

  return totals;
}

export interface QuestProgress {
  label: string;
  current: number;
  target: number;
  completed: boolean;
}

export function evaluateChapterProgress(
  cityState: CityState,
  chapterDef: ChapterDefinition,
): { quests: QuestProgress[]; allCompleted: boolean } {
  const metrics = calculateCityMetrics(cityState.buildings);

  const quests: QuestProgress[] = chapterDef.quests.map((q) => {
    let current = 0;
    if (q.checkType === 'building_count') {
      current = cityState.buildings.length;
    } else if (q.checkType === 'specific_building' && q.targetKey) {
      const keys = q.targetKey.split('|');
      current = cityState.buildings.filter((b) => keys.includes(b.buildingType)).length;
    } else if (q.checkType === 'xp') {
      current = cityState.xp;
    } else if (q.checkType === 'metric' && q.targetKey) {
      current = metrics[q.targetKey as keyof CityMetrics] ?? 0;
    }

    return {
      label: q.label,
      current,
      target: q.targetValue,
      completed: current >= q.targetValue,
    };
  });

  return {
    quests,
    allCompleted: quests.every((q) => q.completed),
  };
}

export function getActiveChapterDefinition(chapterNumber: number): ChapterDefinition {
  return CHAPTERS.find((c) => c.chapter === chapterNumber) ?? CHAPTERS[CHAPTERS.length - 1];
}
