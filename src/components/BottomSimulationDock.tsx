import React, { useState } from 'react';
import {
  Power,
  RotateCcw,
  Eye,
  EyeOff,
  Layers,
  Crosshair,
  Volume2,
  VolumeX,
  Maximize2,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Sliders,
  Activity,
  Camera,
  AlertTriangle,
} from 'lucide-react';
import {
  SimulationControlsState,
  MechanicalTelemetry,
  GearPosition,
  GEAR_SPECS,
  LabSectionId,
  computeFourCylinderBank,
} from '../simulation/mechanics';
import {
  VEHICLE_COMPONENTS,
  CATEGORY_LABELS_FR,
  ComponentCategory,
} from '../data/componentsData';

interface BottomSimulationDockProps {
  simState: SimulationControlsState;
  telemetry: MechanicalTelemetry;
  shiftWarning: string | null;
  hoveredComponentId: string | null;
  onUpdateState: (patch: Partial<SimulationControlsState>) => void;
  onAttemptGearShift: (gear: GearPosition) => void;
  onSelectComponent: (componentId: string, focusCamera?: boolean) => void;
  onSelectLabSection: (section: LabSectionId) => void;
  onResetCamera: () => void;
  onApplyCameraPreset: (pos: [number, number, number], target: [number, number, number]) => void;
  onToggleFullscreen: () => void;
}

type DockTab = 'controls' | 'ficha' | 'drivetrain' | 'labs';

const GEARS_ORDER: GearPosition[] = ['1', '2', '3', '4', '5', '6', 'R', 'N'];

export const BottomSimulationDock: React.FC<BottomSimulationDockProps> = ({
  simState,
  telemetry,
  shiftWarning,
  hoveredComponentId,
  onUpdateState,
  onAttemptGearShift,
  onSelectComponent,
  onSelectLabSection,
  onResetCamera,
  onApplyCameraPreset,
  onToggleFullscreen,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<DockTab>('controls');
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'all'>('all');

  const selectedComponent =
    VEHICLE_COMPONENTS.find((c) => c.id === simState.selectedComponentId) ||
    VEHICLE_COMPONENTS[0];

  const hoveredComponent = hoveredComponentId
    ? VEHICLE_COMPONENTS.find((c) => c.id === hoveredComponentId)
    : null;

  const filteredComponents =
    selectedCategory === 'all'
      ? VEHICLE_COMPONENTS
      : VEHICLE_COMPONENTS.filter((c) => c.category === selectedCategory);

  const cylinders = computeFourCylinderBank(
    simState.engineRunning ? (telemetry.effectiveEngineRpm / 60) * 0.5 : 0
  );

  return (
    <div
      className="fixed bottom-3 left-1/2 z-20 w-[min(1180px,96vw)] pointer-events-auto transition-transform duration-200 ease-out"
      style={{
        transform: collapsed ? 'translate(-50%, calc(100% - 36px))' : 'translate(-50%, 0)',
      }}
    >
      {/* Top Bar of Dock: Zen/Cinema Collapse Button + Live Telemetry Summary Strip */}
      <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
        {/* Live Selected / Hovered Component Callout */}
        <div className="flex items-center gap-3 px-3.5 py-1.5 bg-[#0D1117]/95 border border-slate-800 rounded-md text-xs text-slate-300 shadow-lg">
          <span className="font-semibold text-white whitespace-nowrap">
            {hoveredComponent ? hoveredComponent.name : selectedComponent.name}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-400 hidden sm:inline truncate max-w-[260px]">
            {hoveredComponent
              ? hoveredComponent.englishTechnicalName
              : selectedComponent.englishTechnicalName}
          </span>
          <span aria-hidden="true" className="text-slate-600 hidden md:inline">·</span>
          <button
            type="button"
            onClick={() => {
              setCollapsed(false);
              setActiveTab('ficha');
            }}
            className="text-[#38BDF8] hover:underline font-medium whitespace-nowrap"
          >
            Voir Fiche Technique
          </button>
        </div>

        {/* Center Collapse / Expand Toggle Button */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0D1117]/95 hover:bg-[#161C26] border border-slate-700 rounded-md text-xs font-medium text-slate-200 shadow-lg transition-colors whitespace-nowrap shrink-0"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Afficher Contrôles</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Mode Cinéma</span>
            </>
          )}
        </button>

        {/* Live Telemetry Readout (Tabular Numerals) */}
        <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 bg-[#0D1117]/95 border border-slate-800 rounded-md text-xs font-mono tabular-nums text-slate-300 shadow-lg">
          <span>
            MOTEUR: <strong className="text-white">{telemetry.effectiveEngineRpm}</strong> tr/min
          </span>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span>
            RAPPORT: <strong className="text-[#38BDF8]">{simState.gear}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span>
            VITESSE: <strong className="text-white">{telemetry.vehicleSpeedKmh}</strong> km/h
          </span>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span>
            TEMP: <strong className="text-amber-400">{telemetry.engineTempC}°C</strong>
          </span>
        </div>
      </div>

      {/* Shift Interlock Warning Banner (when user tries an impossible gear transition) */}
      {shiftWarning && (
        <div
          role="alert"
          className="mb-1.5 px-4 py-2 bg-amber-950/95 border border-amber-600/70 rounded-md flex items-center justify-between gap-3 text-xs text-amber-200 shadow-lg"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{shiftWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => onUpdateState({ clutchPedal: 100 })}
            className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 rounded text-amber-100 font-medium whitespace-nowrap shrink-0"
          >
            Débrayer (100 %)
          </button>
        </div>
      )}

      {/* Main Unified Control Dock Surface (Solid dark graphite #0D1117/95 — no backdrop-filter over WebGL) */}
      <div className="bg-[#0D1117]/95 border border-slate-800 rounded-lg shadow-2xl overflow-hidden">
        {/* Dock Sub-Navigation Bar & Quick Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-800/90 bg-[#090B0E]/90">
          {/* 4 Functional Tabs */}
          <div className="flex items-center gap-1" role="tablist" aria-label="Panneaux du simulateur">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'controls'}
              onClick={() => setActiveTab('controls')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'controls'
                  ? 'bg-[#0EA5E9] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Poste de Simulation</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ficha'}
              onClick={() => setActiveTab('ficha')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'ficha'
                  ? 'bg-[#0EA5E9] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Fiche Technique & Composants ({VEHICLE_COMPONENTS.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'drivetrain'}
              onClick={() => setActiveTab('drivetrain')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'drivetrain'
                  ? 'bg-[#0EA5E9] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Chaîne Cinématique & Cycle 4 Temps</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'labs'}
              onClick={() => setActiveTab('labs')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'labs'
                  ? 'bg-[#0EA5E9] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Laboratoires & Caméras</span>
            </button>
          </div>

          {/* Right Quick Viewport Utilities */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateState({ xrayMode: !simState.xrayMode })}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                simState.xrayMode
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
              title="Activer la carrosserie transparente Rayons-X"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Rayons-X</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateState({ hideExteriorBody: !simState.hideExteriorBody })}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                simState.hideExteriorBody
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
              title="Afficher ou masquer la carrosserie extérieure"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>{simState.hideExteriorBody ? 'Afficher Carrosserie' : 'Masquer Carrosserie'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateState({
                  isolatedComponentId:
                    simState.isolatedComponentId === simState.selectedComponentId
                      ? null
                      : simState.selectedComponentId,
                })
              }
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                simState.isolatedComponentId
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
              title="Isoler uniquement le composant sélectionné"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{simState.isolatedComponentId ? 'Quitter Isolation' : 'Isoler Pièce'}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateState({ soundEnabled: !simState.soundEnabled })}
              aria-label={simState.soundEnabled ? 'Couper le son moteur' : 'Activer le son moteur'}
              className={`p-1.5 rounded border transition-colors shrink-0 ${
                simState.soundEnabled
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Synthétiseur Audio Moteur"
            >
              {simState.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={onResetCamera}
              aria-label="Réinitialiser la caméra"
              className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
              title="Réinitialiser la vue et l'assemblage"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Caméra</span>
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label="Mode plein écran"
              className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-400 hover:text-white transition-colors shrink-0"
              title="Mode Plein Écran"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ======================== TAB 1: SIMULATION CONTROLS ======================== */}
        {activeTab === 'controls' && (
          <div className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Column 1 (3 cols): Engine Start/Stop + RPM & Temperature */}
            <div className="md:col-span-3 flex flex-col gap-2.5 pr-2 md:border-r md:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateState({ engineRunning: !simState.engineRunning })}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded font-semibold text-xs transition-colors whitespace-nowrap ${
                    simState.engineRunning
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{simState.engineRunning ? 'MOTEUR ON (ARRÊTER)' : 'DÉMARRER MOTEUR'}</span>
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="slider-rpm" className="text-slate-300 font-medium">
                    Régime Moteur (RPM)
                  </label>
                  <span className="font-mono tabular-nums text-[#38BDF8] font-semibold">
                    {telemetry.effectiveEngineRpm} tr/min
                  </span>
                </div>
                <input
                  id="slider-rpm"
                  type="range"
                  min={800}
                  max={7000}
                  step={50}
                  value={simState.targetRpm}
                  onChange={(e) => onUpdateState({ targetRpm: Number(e.target.value) })}
                  className="w-full autolab-slider"
                />
                <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
                  <span>Couple: {telemetry.engineTorqueNm} Nm</span>
                  <span>Temp: {telemetry.engineTempC} °C</span>
                  <span>Huile: {telemetry.oilPressureBar} bar</span>
                </div>
              </div>
            </div>

            {/* Column 2 (3 cols): Clutch Pedal (Embrayage) & Brake Pedal (Freinage) */}
            <div className="md:col-span-3 flex flex-col gap-2.5 pr-2 md:border-r md:border-slate-800">
              {/* Clutch Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="slider-clutch" className="text-slate-300 font-medium">
                    Pédale d’Embrayage
                  </label>
                  <span className="font-mono tabular-nums text-amber-400 font-semibold">
                    {simState.clutchPedal}% · {telemetry.clutchStateFr.split(' ')[0]}
                  </span>
                </div>
                <input
                  id="slider-clutch"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={simState.clutchPedal}
                  onChange={(e) => onUpdateState({ clutchPedal: Number(e.target.value) })}
                  className="w-full autolab-slider"
                />
              </div>

              {/* Brake Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="slider-brake" className="text-slate-300 font-medium">
                    Pédale de Frein
                  </label>
                  <span className="font-mono tabular-nums text-rose-400 font-semibold">
                    {simState.brakePedal}% · {telemetry.brakeHydraulicPressureBar} bar
                  </span>
                </div>
                <input
                  id="slider-brake"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={simState.brakePedal}
                  onChange={(e) => onUpdateState({ brakePedal: Number(e.target.value) })}
                  className="w-full autolab-slider"
                />
              </div>
            </div>

            {/* Column 3 (3 cols): Manual Transmission Gear Selector (1-6, R, N) */}
            <div className="md:col-span-3 flex flex-col gap-2 pr-2 md:border-r md:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Boîte Manuelle (6 + R)</span>
                <span className="font-mono tabular-nums text-slate-400">
                  Ratio: <strong className="text-white">{GEAR_SPECS[simState.gear].ratio}:1</strong>
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Sélecteur de vitesse">
                {GEARS_ORDER.map((g) => {
                  const active = simState.gear === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onAttemptGearShift(g)}
                      aria-label={`Rapport ${g}`}
                      className={`py-1.5 rounded text-xs font-mono font-semibold border transition-colors ${
                        active
                          ? 'bg-[#0EA5E9] border-[#38BDF8] text-white shadow'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                <span>Arbre Entrée: {telemetry.gearboxInputRpm} rpm</span>
                <span>Roues: {telemetry.wheelRpm} rpm</span>
              </div>
            </div>

            {/* Column 4 (3 cols): Steering, Suspension & Exploded View */}
            <div className="md:col-span-3 flex flex-col gap-2">
              {/* Steering Angle Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-0.5">
                  <label htmlFor="slider-steering" className="text-slate-300 font-medium">
                    Direction (Volant)
                  </label>
                  <span className="font-mono tabular-nums text-[#38BDF8]">
                    {simState.steeringAngleDeg > 0 ? `+${simState.steeringAngleDeg}° (G)` : simState.steeringAngleDeg < 0 ? `${simState.steeringAngleDeg}° (D)` : '0° (Centre)'}
                  </span>
                </div>
                <input
                  id="slider-steering"
                  type="range"
                  min={-35}
                  max={35}
                  step={1}
                  value={simState.steeringAngleDeg}
                  onChange={(e) => onUpdateState({ steeringAngleDeg: Number(e.target.value) })}
                  className="w-full autolab-slider"
                />
              </div>

              {/* Exploded View Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-0.5">
                  <label htmlFor="slider-exploded" className="text-slate-300 font-medium flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Vue Éclatée 3D</span>
                  </label>
                  <span className="font-mono tabular-nums text-white font-semibold">
                    {simState.explodedViewFactor}%
                  </span>
                </div>
                <input
                  id="slider-exploded"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={simState.explodedViewFactor}
                  onChange={(e) => onUpdateState({ explodedViewFactor: Number(e.target.value) })}
                  className="w-full autolab-slider"
                />
              </div>

              {/* Suspension Road Bump Toggle */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] text-slate-400">Test Suspension :</span>
                <div className="flex items-center gap-1">
                  {[
                    { label: 'Route Lisse', val: 0 },
                    { label: 'Ondulations', val: 45 },
                    { label: 'Chocs Intenses', val: 95 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => onUpdateState({ suspensionBumpIntensity: preset.val })}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors whitespace-nowrap ${
                        simState.suspensionBumpIntensity === preset.val
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 2: EDUCATIONAL COMPONENT FICHA ======================== */}
        {activeTab === 'ficha' && (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 max-h-[310px] overflow-y-auto autolab-scroll">
            {/* Left (4 cols): Component Browser by System Category */}
            <div className="lg:col-span-4 flex flex-col gap-2 pr-2 lg:border-r lg:border-slate-800">
              <div className="flex flex-col gap-1">
                <label htmlFor="category-select" className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                  Filtrer par Système Mécanique
                </label>
                <select
                  id="category-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as ComponentCategory | 'all')}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                >
                  <option value="all">Tous les systèmes ({VEHICLE_COMPONENTS.length})</option>
                  {(Object.keys(CATEGORY_LABELS_FR) as ComponentCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS_FR[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1 max-h-[210px] overflow-y-auto autolab-scroll pr-1">
                {filteredComponents.map((comp) => {
                  const isSel = comp.id === selectedComponent.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => onSelectComponent(comp.id, true)}
                      className={`text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center justify-between gap-2 ${
                        isSel
                          ? 'bg-[#0EA5E9] text-white font-semibold'
                          : 'bg-slate-900/70 hover:bg-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="truncate">{comp.name}</span>
                      <span className={`text-[10px] whitespace-nowrap ${isSel ? 'text-sky-100' : 'text-slate-400'}`}>
                        {comp.categoryLabelFr.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right (8 cols): Complete 8-Point Educational Technical Sheet in French */}
            <div className="lg:col-span-8 flex flex-col gap-2.5 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-2">
                <div>
                  <div className="text-[11px] text-[#38BDF8] font-medium">
                    {selectedComponent.categoryLabelFr} · FR: {selectedComponent.frenchTechnicalName}
                  </div>
                  <h3 className="text-base font-bold text-white font-display">
                    {selectedComponent.name}
                  </h3>
                  <div className="text-xs text-slate-400">
                    English Technical Name : <span className="text-slate-200 font-mono">{selectedComponent.englishTechnicalName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectComponent(selectedComponent.id, true)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-medium whitespace-nowrap"
                  >
                    Cadrer Caméra 3D
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState({
                        isolatedComponentId:
                          simState.isolatedComponentId === selectedComponent.id
                            ? null
                            : selectedComponent.id,
                      })
                    }
                    className="px-2.5 py-1 bg-[#0EA5E9] hover:bg-sky-400 text-white rounded text-xs font-medium whitespace-nowrap"
                  >
                    {simState.isolatedComponentId === selectedComponent.id
                      ? 'Afficher Véhicule Complet'
                      : 'Isoler ce Composant'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-slate-900/70 border border-slate-800/90 rounded p-2.5">
                  <div className="font-semibold text-white mb-1">Fonction Principale</div>
                  <p className="text-slate-300 leading-relaxed">{selectedComponent.mainFunction}</p>
                </div>

                <div className="bg-slate-900/70 border border-slate-800/90 rounded p-2.5">
                  <div className="font-semibold text-white mb-1">Principe de Fonctionnement</div>
                  <p className="text-slate-300 leading-relaxed">{selectedComponent.operatingPrinciple}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-slate-900/70 border border-slate-800/90 rounded p-2.5">
                  <div className="font-semibold text-white mb-1">Exemples Pratiques</div>
                  <p className="text-slate-300 leading-relaxed">{selectedComponent.practicalExamples}</p>
                </div>

                <div className="bg-slate-900/70 border border-slate-800/90 rounded p-2.5">
                  <div className="font-semibold text-white mb-1">Spécifications Techniques</div>
                  <ul className="space-y-1 text-slate-300 font-mono text-[11px]">
                    {selectedComponent.technicalSpecs.map((spec, i) => (
                      <li key={i}>· {spec}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-900/70 border border-slate-800/90 rounded p-2.5">
                  <div className="font-semibold text-white mb-1">Composants Connectés</div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedComponent.connectedComponents.map((connName, i) => {
                      const match = VEHICLE_COMPONENTS.find(
                        (c) =>
                          c.name.toLowerCase().includes(connName.toLowerCase().slice(0, 8)) ||
                          connName.toLowerCase().includes(c.name.toLowerCase().slice(0, 8))
                      );
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => match && onSelectComponent(match.id, true)}
                          className="text-left text-[11px] text-[#38BDF8] hover:underline"
                        >
                          → {connName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 3: DRIVETRAIN POWER FLOW & 4-STROKE CYCLE ======================== */}
        {activeTab === 'drivetrain' && (
          <div className="p-3.5 flex flex-col gap-3">
            {/* Energy Transfer Path: Engine -> Flywheel -> Clutch -> Gearbox -> Driveshaft -> Differential -> Axles -> Wheels */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-white">
                  Flux Énergétique de la Chaîne Cinématique (Drivetrain Power Flow)
                </span>
                <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simState.powerFlowVisible}
                    onChange={(e) => onUpdateState({ powerFlowVisible: e.target.checked })}
                    className="rounded border-slate-700"
                  />
                  <span>Afficher les impulsions d’énergie 3D</span>
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 text-xs">
                {[
                  {
                    id: 'engine_block',
                    step: '1. Moteur',
                    rpm: `${telemetry.effectiveEngineRpm} rpm`,
                    detail: `${telemetry.engineTorqueNm} Nm`,
                    active: simState.engineRunning,
                  },
                  {
                    id: 'flywheel',
                    step: '2. Volant Moteur',
                    rpm: `${telemetry.effectiveEngineRpm} rpm`,
                    detail: 'Inertie 0.14 kg·m²',
                    active: simState.engineRunning,
                  },
                  {
                    id: 'clutch_disc',
                    step: '3. Embrayage',
                    rpm: `${Math.round(telemetry.clutchCouplingFactor * 100)}% couplé`,
                    detail: `Écart: ${telemetry.clutchSeparationMm} mm`,
                    active: simState.engineRunning && telemetry.clutchCouplingFactor > 0.05,
                  },
                  {
                    id: 'manual_gearbox',
                    step: `4. Boîte (${simState.gear})`,
                    rpm: `${telemetry.gearboxInputRpm} → ${telemetry.gearboxOutputRpm} rpm`,
                    detail: `Ratio ${GEAR_SPECS[simState.gear].ratio}:1`,
                    active: telemetry.powerTransferActive,
                  },
                  {
                    id: 'driveshaft',
                    step: '5. Arbre Trans.',
                    rpm: `${telemetry.driveshaftRpm} rpm`,
                    detail: 'Cardans 1:1',
                    active: telemetry.powerTransferActive,
                  },
                  {
                    id: 'differential',
                    step: '6. Différentiel',
                    rpm: `${telemetry.wheelRpm} rpm`,
                    detail: 'Pont final 3.94:1',
                    active: telemetry.powerTransferActive,
                  },
                  {
                    id: 'brake_discs',
                    step: '7. Essieux & Freins',
                    rpm: `${telemetry.brakeHydraulicPressureBar} bar`,
                    detail: `Disque ${telemetry.brakeDiscTempC}°C`,
                    active: telemetry.powerTransferActive,
                  },
                  {
                    id: 'wheels_tires',
                    step: '8. Roues Motrices',
                    rpm: `${telemetry.vehicleSpeedKmh} km/h`,
                    detail: `Couple: ${telemetry.wheelTorqueNm} Nm`,
                    active: telemetry.powerTransferActive,
                  },
                ].map((node) => (
                  <button
                    key={node.step}
                    type="button"
                    onClick={() => onSelectComponent(node.id, true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      node.active
                        ? 'bg-sky-950/50 border-sky-500/60 text-slate-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] truncate text-white">{node.step}</div>
                    <div className="font-mono tabular-nums text-[11px] text-[#38BDF8] mt-0.5">
                      {node.rpm}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{node.detail}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 4-Cylinder Firing Order 1-3-4-2 Real-time Cycle Status */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-800 text-xs">
              {cylinders.map((c) => (
                <div
                  key={c.cylinderIndex}
                  className="px-2.5 py-1.5 rounded bg-slate-900/80 border border-slate-800 flex items-center justify-between"
                >
                  <span className="font-medium text-slate-300">
                    Cylindre {c.cylinderIndex + 1}
                  </span>
                  <span className="font-mono text-[11px] text-[#38BDF8]">
                    {c.strokePhaseFr}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================== TAB 4: 8 LAB SECTIONS & PREDEFINED CAMERA ANGLES ======================== */}
        {activeTab === 'labs' && (
          <div className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7">
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Sections & Laboratoires Spécialisés (8 Modules)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {[
                  { id: 'home' as LabSectionId, label: '1. Accueil / Aperçu' },
                  { id: 'garage' as LabSectionId, label: '2. Garage 3D Complet' },
                  { id: 'engine' as LabSectionId, label: '3. Labo Moteur' },
                  { id: 'transmission' as LabSectionId, label: '4. Embrayage & Boîte' },
                  { id: 'braking' as LabSectionId, label: '5. Labo Freinage' },
                  { id: 'suspension' as LabSectionId, label: '6. Suspension & Direction' },
                  { id: 'exploded' as LabSectionId, label: '7. Mode Vue Éclatée' },
                  { id: 'learning' as LabSectionId, label: '8. Centre d’Étude' },
                ].map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSelectLabSection(sec.id)}
                    className={`px-2.5 py-2 rounded text-xs font-medium border text-left transition-colors truncate ${
                      simState.activeSection === sec.id
                        ? 'bg-[#0EA5E9] border-[#38BDF8] text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 md:border-l md:border-slate-800 md:pl-4">
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Angles de Caméra d’Ingénierie Prédéfinis
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  {
                    label: 'Vue 3/4 Studio',
                    pos: [3.4, 1.85, 3.3] as [number, number, number],
                    target: [0.15, 0.45, 0] as [number, number, number],
                  },
                  {
                    label: 'Bloc Moteur DOHC',
                    pos: [2.05, 1.25, 1.45] as [number, number, number],
                    target: [1.25, 0.58, 0] as [number, number, number],
                  },
                  {
                    label: 'Embrayage & Boîte',
                    pos: [0.95, 0.9, 1.4] as [number, number, number],
                    target: [0.45, 0.4, 0] as [number, number, number],
                  },
                  {
                    label: 'Disque & Étrier Av.',
                    pos: [1.95, 0.65, 1.55] as [number, number, number],
                    target: [1.35, 0.35, 0.78] as [number, number, number],
                  },
                  {
                    label: 'Pont & Différentiel',
                    pos: [-2.05, 1.0, 1.6] as [number, number, number],
                    target: [-1.35, 0.35, 0] as [number, number, number],
                  },
                  {
                    label: 'Vue Panoramique Haut',
                    pos: [0.1, 4.4, 2.2] as [number, number, number],
                    target: [0, 0.35, 0] as [number, number, number],
                  },
                ].map((cam) => (
                  <button
                    key={cam.label}
                    type="button"
                    onClick={() => onApplyCameraPreset(cam.pos, cam.target)}
                    className="px-2.5 py-2 rounded text-xs font-medium bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 text-slate-300 hover:text-white transition-colors truncate"
                  >
                    {cam.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
