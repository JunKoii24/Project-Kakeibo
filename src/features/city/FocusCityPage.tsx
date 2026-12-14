import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Coins,
  Eye,
  EyeOff,
  Hammer,
  Lock,
  Move,
  Pause,
  Play,
  RotateCw,
  Sparkles,
  Square,
  Timer,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { Badge, Button, Input, Panel, ProgressBar } from '@/design-system/components';
import { formatTimerClock } from '@/core/format';
import { useAppStore } from '@/core/store';
import type { PomodoroMode } from '@/core/types';
import { POMODORO_MODE_LABELS } from '@/features/pomodoro/logic';
import { BUILDING_MAP, BUILDINGS } from './data/buildings';
import { CHAPTERS } from './data/chapters';
import {
  calculateCityMetrics,
  evaluateChapterProgress,
  getActiveChapterDefinition,
  getOrientedFootprint,
  getUpgradeCost,
} from './logic';
import { CityScene } from './renderer/CityScene';
import { ambientAudio } from './renderer/ambientAudio';

const MODE_OPTIONS: { id: PomodoroMode; label: string }[] = [
  { id: 'focus', label: 'Focus 25p' },
  { id: 'deep_focus', label: 'Deep 50p' },
  { id: 'short_break', label: 'Nghỉ 5p' },
  { id: 'long_break', label: 'Nghỉ 15p' },
  { id: 'custom', label: 'Tùy chỉnh' },
];

export const FocusCityPage: React.FC<{ isVisible: boolean }> = ({ isVisible }) => {
  const {
    settings,
    cityState,
    assignments,
    activePomodoro,
    remainingSeconds,
    updateSettings,
    startPomodoro,
    pausePomodoro,
    resumePomodoro,
    cancelPomodoro,
    placeBuilding,
    moveBuilding,
    upgradeBuilding,
    removeBuilding,
    completeChapter,
  } = useAppStore();

  const [selectedBuildingType, setSelectedBuildingType] = useState<string | null>(null);
  const [placementRotation, setPlacementRotation] = useState(0);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [catalogChapterFilter, setCatalogChapterFilter] = useState<number | 'unlocked'>('unlocked');

  const [showMetrics, setShowMetrics] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [focusModeOverlay, setFocusModeOverlay] = useState(false);

  const [modeChoice, setModeChoice] = useState<PomodoroMode>('focus');
  const [customMinutes, setCustomMinutes] = useState(35);
  const [linkedAssignmentId, setLinkedAssignmentId] = useState<string>('');
  const [docHidden, setDocHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (settings.ambientSoundEnabled && isVisible) {
      ambientAudio.start();
    } else {
      ambientAudio.stop();
    }
    return () => ambientAudio.stop();
  }, [settings.ambientSoundEnabled, isVisible]);

  const metrics = useMemo(() => calculateCityMetrics(cityState.buildings), [cityState.buildings]);
  const currentChapterDef = useMemo(
    () => getActiveChapterDefinition(cityState.currentChapter),
    [cityState.currentChapter],
  );
  const chapterEval = useMemo(
    () => evaluateChapterProgress(cityState, currentChapterDef),
    [cityState, currentChapterDef],
  );

  const buildLocked =
    Boolean(activePomodoro) &&
    activePomodoro?.mode !== 'short_break' &&
    activePomodoro?.mode !== 'long_break' &&
    settings.lockCityDuringFocus;

  const catalogBuildings = useMemo(() => {
    if (catalogChapterFilter === 'unlocked') {
      return BUILDINGS.filter((b) => b.chapter <= cityState.currentChapter);
    }
    return BUILDINGS.filter((b) => b.chapter === catalogChapterFilter);
  }, [catalogChapterFilter, cityState.currentChapter]);

  const selectedBuilding = useMemo(
    () => cityState.buildings.find((b) => b.id === selectedBuildingId) ?? null,
    [cityState.buildings, selectedBuildingId],
  );
  const selectedDef = selectedBuilding ? BUILDING_MAP.get(selectedBuilding.buildingType) ?? null : null;

  const linkedAssignment = useMemo(() => {
    const aid = activePomodoro?.linkedAssignmentId || linkedAssignmentId;
    return assignments.find((a) => a.id === aid) ?? null;
  }, [assignments, activePomodoro, linkedAssignmentId]);

  const handlePlaceAt = async (gx: number, gz: number) => {
    if (buildLocked || !selectedBuildingType) return;
    const def = BUILDING_MAP.get(selectedBuildingType);
    if (!def) return;
    const [fw, fd] = getOrientedFootprint(def.size, placementRotation);
    await placeBuilding({
      buildingType: def.id,
      gridX: gx,
      gridZ: gz,
      rotation: placementRotation,
      costEnergy: def.costEnergy,
      costCoins: def.costCoins,
      footprintW: fw,
      footprintD: fd,
    });
  };

  const handleMoveTo = async (id: string, gx: number, gz: number) => {
    const existing = cityState.buildings.find((b) => b.id === id);
    if (!existing) return;
    const def = BUILDING_MAP.get(existing.buildingType);
    const [fw, fd] = def ? getOrientedFootprint(def.size, placementRotation) : [1, 1];
    await moveBuilding({
      id,
      gridX: gx,
      gridZ: gz,
      rotation: placementRotation,
      footprintW: fw,
      footprintD: fd,
    });
    setMovingBuildingId(null);
  };

  return (
    <div className="relative h-[calc(100vh-2.5rem)] min-h-[560px] rounded-xl overflow-hidden border border-[var(--border-color)] bg-obsidian">
      {/* 3D Viewport */}
      <div className="absolute inset-0">
        <CityScene
          buildings={cityState.buildings}
          selectedBuildingType={buildLocked ? null : selectedBuildingType}
          placementRotation={placementRotation}
          movingBuildingId={buildLocked ? null : movingBuildingId}
          selectedBuildingId={selectedBuildingId}
          onSelectBuilding={(id) => {
            setSelectedBuildingId(id);
            setSelectedBuildingType(null);
          }}
          onPlaceAt={handlePlaceAt}
          onMoveTo={handleMoveTo}
          graphicsQuality={settings.graphicsQuality}
          fpsLimit={settings.fpsLimit}
          ambientEffectsEnabled={settings.ambientEffectsEnabled}
          timeOfDay={settings.timeOfDay}
          paused={!isVisible || docHidden}
        />
      </div>

      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl bg-[var(--bg-surface)]/95 border border-[var(--border-color)] px-3.5 py-2 shadow-sm">
          <span className="flex items-center gap-1.5 text-xs font-mono font-semibold text-saving">
            <Zap className="w-3.5 h-3.5" /> {cityState.energy} Energy
          </span>
          <span className="text-[var(--border-color)]">|</span>
          <span className="flex items-center gap-1.5 text-xs font-mono font-semibold text-gold">
            <Coins className="w-3.5 h-3.5" /> {cityState.coins} Coins
          </span>
          <span className="text-[var(--border-color)]">|</span>
          <span className="flex items-center gap-1.5 text-xs font-mono font-semibold text-income">
            <Sparkles className="w-3.5 h-3.5" /> {cityState.xp} XP
          </span>
          <span className="text-[var(--border-color)]">|</span>
          <Badge tone="gold">
            Ch.{cityState.currentChapter}: {currentChapterDef.title}
          </Badge>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setShowChapters((v) => !v)}>
            <Trophy className="w-3.5 h-3.5 text-gold" /> Chapter
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setShowMetrics((v) => !v)}>
            <BarChart3 className="w-3.5 h-3.5 text-saving" /> Chỉ số
          </Button>
          <Button
            size="sm"
            variant={focusModeOverlay ? 'primary' : 'secondary'}
            onClick={() => setFocusModeOverlay((v) => !v)}
          >
            {focusModeOverlay ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            Focus Mode
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              updateSettings({ ...settings, ambientSoundEnabled: !settings.ambientSoundEnabled })
            }
            title="Âm thanh môi trường"
          >
            {settings.ambientSoundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-income" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </div>

      {/* Pomodoro Compact Widget (top-right or centered in Focus Mode) */}
      <div
        className={`z-20 transition-all ${
          focusModeOverlay
            ? 'absolute top-20 left-1/2 -translate-x-1/2 w-[380px] max-w-[92vw]'
            : 'absolute top-16 right-3 w-80'
        }`}
      >
        <Panel className="bg-[var(--bg-surface)]/95 p-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-gold" />
              {activePomodoro ? POMODORO_MODE_LABELS[activePomodoro.mode] : 'Pomodoro Focus'}
            </span>
            {buildLocked && (
              <Badge tone="gold">
                <Lock className="w-3 h-3 mr-1" /> Khóa xây dựng
              </Badge>
            )}
          </div>

          <div className="text-center py-1">
            <div className="text-4xl font-mono font-bold tracking-tight">
              {formatTimerClock(remainingSeconds)}
            </div>
            {linkedAssignment && (
              <div className="text-[11px] text-[var(--text-secondary)] mt-1 flex items-center justify-center gap-1 truncate">
                <BookOpen className="w-3 h-3 text-gold shrink-0" />
                <span className="truncate">{linkedAssignment.title}</span>
              </div>
            )}
          </div>

          {!activePomodoro ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1">
                {MODE_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setModeChoice(m.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                      modeChoice === m.id
                        ? 'bg-gold text-obsidian'
                        : 'bg-[var(--bg-app)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {modeChoice === 'custom' && (
                <Input
                  type="number"
                  min={1}
                  max={180}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Number(e.target.value))}
                  placeholder="Số phút"
                />
              )}
              <select
                value={linkedAssignmentId}
                onChange={(e) => setLinkedAssignmentId(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-app)] border border-[var(--border-color)] px-2.5 py-1.5 text-xs"
              >
                <option value="">Không gắn bài tập</option>
                {assignments
                  .filter((a) => a.status !== 'done')
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({a.focusedMinutes}/{a.estimatedMinutes}p)
                    </option>
                  ))}
              </select>
              <Button
                variant="primary"
                className="w-full"
                onClick={() =>
                  startPomodoro(modeChoice, customMinutes, linkedAssignmentId || null)
                }
              >
                <Play className="w-3.5 h-3.5" /> Bắt đầu phiên
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {activePomodoro.status === 'running' ? (
                <Button variant="secondary" className="flex-1" onClick={pausePomodoro}>
                  <Pause className="w-3.5 h-3.5" /> Tạm dừng
                </Button>
              ) : (
                <Button variant="primary" className="flex-1" onClick={resumePomodoro}>
                  <Play className="w-3.5 h-3.5" /> Tiếp tục
                </Button>
              )}
              <Button
                variant="danger"
                onClick={cancelPomodoro}
                title="Kết thúc sớm (không bị phạt)"
              >
                <Square className="w-3.5 h-3.5" /> Dừng
              </Button>
            </div>
          )}
        </Panel>
      </div>

      {/* City Metrics Panel */}
      {showMetrics && (
        <Panel className="absolute top-16 left-3 w-72 z-20 bg-[var(--bg-surface)]/95 p-4 space-y-2 shadow-lg">
          <div className="text-xs font-semibold mb-1">Chỉ số thành phố Kogane</div>
          {[
            ['Dân số', metrics.population],
            ['Hạnh phúc', metrics.happiness],
            ['Giáo dục', metrics.education],
            ['Y tế', metrics.health],
            ['Môi trường', metrics.environment],
            ['Điện lực', metrics.power],
            ['Nước sạch', metrics.water],
            ['Hạ tầng', metrics.infrastructure],
          ].map(([label, val]) => (
            <div key={String(label)} className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">{label}</span>
              <span className="font-mono font-semibold">{val}</span>
            </div>
          ))}
        </Panel>
      )}

      {/* Chapter Quests Panel */}
      {showChapters && (
        <Panel className="absolute top-16 left-3 w-80 z-20 bg-[var(--bg-surface)]/95 p-4 space-y-3 shadow-lg max-h-[65vh] overflow-y-auto">
          <div>
            <div className="text-xs text-gold font-semibold">
              Chapter {currentChapterDef.chapter}/8 · {currentChapterDef.title}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              {currentChapterDef.subtitle}
            </div>
          </div>

          <div className="space-y-2">
            {chapterEval.quests.map((q) => (
              <div key={q.label} className="text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={q.completed ? 'text-income font-medium' : ''}>{q.label}</span>
                  <span className="font-mono text-[11px] shrink-0">
                    {Math.min(q.current, q.target)}/{q.target}
                  </span>
                </div>
                <ProgressBar
                  value={q.current}
                  max={q.target}
                  colorClass={q.completed ? 'bg-income' : 'bg-gold'}
                />
              </div>
            ))}
          </div>

          {!cityState.completedChapters.includes(currentChapterDef.chapter) ? (
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              disabled={!chapterEval.allCompleted}
              onClick={() =>
                completeChapter({
                  chapter: currentChapterDef.chapter,
                  rewardEnergy: currentChapterDef.rewardEnergy,
                  rewardCoins: currentChapterDef.rewardCoins,
                  rewardXp: currentChapterDef.rewardXp,
                })
              }
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {chapterEval.allCompleted
                ? `Nhận thưởng (+${currentChapterDef.rewardEnergy}E, +${currentChapterDef.rewardCoins}C)`
                : 'Hoàn thành nhiệm vụ để mở Chapter tiếp'}
            </Button>
          ) : (
            <Badge tone="income" className="w-full justify-center py-1">
              Đã hoàn thành toàn bộ 8 Chapters!
            </Badge>
          )}
        </Panel>
      )}

      {/* Selected Building Inspector */}
      {selectedBuilding && selectedDef && !focusModeOverlay && (
        <Panel className="absolute bottom-36 left-3 w-72 z-20 bg-[var(--bg-surface)]/95 p-3.5 space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">{selectedDef.name}</div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Cấp {selectedBuilding.level}/{selectedDef.maxLevel} · Ô ({selectedBuilding.gridX},{' '}
                {selectedBuilding.gridZ})
              </div>
            </div>
            <button
              onClick={() => setSelectedBuildingId(null)}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Đóng
            </button>
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">{selectedDef.description}</div>

          {!buildLocked && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {selectedBuilding.level < selectedDef.maxLevel && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    const cost = getUpgradeCost(selectedBuilding.buildingType, selectedBuilding.level);
                    upgradeBuilding({
                      id: selectedBuilding.id,
                      costEnergy: cost.energy,
                      costCoins: cost.coins,
                      maxLevel: selectedDef.maxLevel,
                    });
                  }}
                >
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  Nâng cấp ({getUpgradeCost(selectedBuilding.buildingType, selectedBuilding.level).energy}E /{' '}
                  {getUpgradeCost(selectedBuilding.buildingType, selectedBuilding.level).coins}C)
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setMovingBuildingId(selectedBuilding.id);
                  setPlacementRotation(selectedBuilding.rotation);
                }}
              >
                <Move className="w-3.5 h-3.5" /> Di chuyển
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  removeBuilding(selectedBuilding.id);
                  setSelectedBuildingId(null);
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </Panel>
      )}

      {/* Bottom Build Catalog */}
      {!focusModeOverlay && (
        <div className="absolute bottom-3 left-3 right-3 z-10">
          <Panel className="bg-[var(--bg-surface)]/95 p-3 space-y-2 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Hammer className="w-3.5 h-3.5 text-gold" />
                <span className="text-xs font-semibold">Xây dựng công trình</span>
                {selectedBuildingType && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setPlacementRotation((r) => (r + 90) % 360)}
                  >
                    <RotateCw className="w-3 h-3" /> Xoay ({placementRotation}°)
                  </Button>
                )}
                {(selectedBuildingType || movingBuildingId) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setSelectedBuildingType(null);
                      setMovingBuildingId(null);
                    }}
                  >
                    Hủy chọn
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  onClick={() => setCatalogChapterFilter('unlocked')}
                  className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                    catalogChapterFilter === 'unlocked'
                      ? 'bg-gold text-obsidian font-medium'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Đã mở ({cityState.currentChapter})
                </button>
                {CHAPTERS.map((ch) => (
                  <button
                    key={ch.chapter}
                    onClick={() => setCatalogChapterFilter(ch.chapter)}
                    className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                      catalogChapterFilter === ch.chapter
                        ? 'bg-gold text-obsidian font-medium'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    C{ch.chapter}
                  </button>
                ))}
              </div>
            </div>

            {buildLocked ? (
              <div className="py-2 text-center text-xs text-[var(--text-secondary)]">
                Chế độ Focus đang khóa thao tác xây dựng để tránh xao nhãng. Hoàn thành hoặc dừng phiên để xây tiếp.
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {catalogBuildings.map((b) => {
                  const locked = b.chapter > cityState.currentChapter;
                  const affordable =
                    cityState.energy >= b.costEnergy && cityState.coins >= b.costCoins;
                  const active = selectedBuildingType === b.id;
                  return (
                    <button
                      key={b.id}
                      disabled={locked}
                      onClick={() => {
                        setSelectedBuildingId(null);
                        setMovingBuildingId(null);
                        setSelectedBuildingType(active ? null : b.id);
                      }}
                      className={`shrink-0 w-36 text-left rounded-lg border p-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'border-gold bg-gold/15'
                          : 'border-[var(--border-color)] bg-[var(--bg-app)] hover:border-gold/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-medium truncate">{b.name}</span>
                        <span className="text-[10px] text-[var(--text-secondary)]">
                          {b.size[0]}x{b.size[1]}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] font-mono mt-1 ${
                          affordable ? 'text-[var(--text-secondary)]' : 'text-expense'
                        }`}
                      >
                        {locked ? `Mở ở Ch.${b.chapter}` : `${b.costEnergy}E · ${b.costCoins}C`}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
};
