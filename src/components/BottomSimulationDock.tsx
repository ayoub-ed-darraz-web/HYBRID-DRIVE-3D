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
  Zap,
  Flame,
  Sun,
  RefreshCw,
  BatteryCharging,
  Gauge,
} from 'lucide-react';
import {
  SimulationControlsState,
  MechanicalTelemetry,
  GearPosition,
  GEAR_SPECS,
  LabSectionId,
  HybridDriveMode,
  accelerationToRpm,
  rpmToAcceleration,
  computeFourCylinderBank,
} from '../simulation/mechanics';
import {
  VEHICLE_COMPONENTS,
  CATEGORY_LABELS_FR,
  ComponentCategory,
  getArabicComponentLabel,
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

type DockTab = 'controls' | 'drivetrain' | 'ficha' | 'labs';

const GEARS_ORDER: GearPosition[] = ['1', '2', '3', '4', '5', '6', 'R', 'N'];

const DRIVING_MODES: {
  id: HybridDriveMode;
  labelFr: string;
  labelAr: string;
  activeClass: string;
  dotColor: string;
}[] = [
  {
    id: 'thermique',
    labelFr: 'THERMIQUE',
    labelAr: 'الوضع الحراري',
    activeClass: 'bg-amber-600 border-amber-400 text-white shadow-md',
    dotColor: 'bg-amber-400',
  },
  {
    id: 'electrique',
    labelFr: 'ÉLECTRIQUE',
    labelAr: 'الوضع الكهربائي',
    activeClass: 'bg-sky-600 border-sky-300 text-white shadow-md',
    dotColor: 'bg-cyan-400',
  },
  {
    id: 'hybride',
    labelFr: 'HYBRIDE',
    labelAr: 'الوضع الهجين',
    activeClass: 'bg-indigo-600 border-cyan-300 text-white shadow-md',
    dotColor: 'bg-amber-400',
  },
  {
    id: 'regeneration',
    labelFr: 'RÉGÉNÉRATION',
    labelAr: 'استرجاع الطاقة',
    activeClass: 'bg-emerald-600 border-emerald-300 text-white shadow-md',
    dotColor: 'bg-emerald-400',
  },
];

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

  const activeComponent = hoveredComponent || selectedComponent;
  const activeArabicLabel = getArabicComponentLabel(activeComponent.id);

  const filteredComponents =
    selectedCategory === 'all'
      ? VEHICLE_COMPONENTS
      : VEHICLE_COMPONENTS.filter((c) => c.category === selectedCategory);

  const cylinders = computeFourCylinderBank(
    telemetry.effectiveEngineRpm > 0 ? (telemetry.effectiveEngineRpm / 60) * 0.5 : 0
  );

  const handleAccelerationChange = (accelVal: number) => {
    const clamped = Math.max(0, Math.min(100, accelVal));
    onUpdateState({
      accelerationPercent: clamped,
      targetRpm: accelerationToRpm(clamped),
    });
  };

  return (
    <div
      className="fixed bottom-2.5 left-1/2 z-20 w-[min(1240px,96vw)] pointer-events-auto transition-transform duration-200 ease-out"
      style={{
        transform: collapsed ? 'translate(-50%, calc(100% - 36px))' : 'translate(-50%, 0)',
      }}
    >
      {/* Top Bar of Dock: Selected Component (FR + AR) + Zen Collapse Toggle + Live Telemetry */}
      <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
        {/* Live Selected / Hovered Component Callout with French & Arabic label */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0D1117]/95 border border-slate-800 rounded-md text-xs text-slate-300 shadow-lg min-w-0">
          <span className="font-semibold text-white truncate max-w-[240px] sm:max-w-[340px]">
            {activeComponent.name}
          </span>
          {!activeComponent.name.includes(activeArabicLabel) && (
            <>
              <span aria-hidden="true" className="text-slate-600 hidden md:inline">·</span>
              <span className="text-cyan-300 hidden md:inline font-medium whitespace-nowrap" dir="rtl">
                {activeArabicLabel}
              </span>
            </>
          )}
          <span aria-hidden="true" className="text-slate-600 hidden sm:inline">·</span>
          <button
            type="button"
            onClick={() => {
              setCollapsed(false);
              setActiveTab('ficha');
            }}
            className="text-[#38BDF8] hover:underline font-medium whitespace-nowrap shrink-0"
          >
            Fiche Technique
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

        {/* Live Hybrid Telemetry Readout (Tabular Numerals) */}
        <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-1.5 bg-[#0D1117]/95 border border-slate-800 rounded-md text-xs font-mono tabular-nums text-slate-300 shadow-lg">
          <span className="text-amber-400">
            THERMIQUE: <strong className="text-white">{telemetry.effectiveEngineRpm}</strong> rpm
          </span>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span className="text-cyan-400">
            ÉLECTRIQUE: <strong className="text-white">{telemetry.electricMotorRpm}</strong> rpm
          </span>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span className="text-emerald-400">
            BATTERIE HV: <strong className="text-white">{Math.round(simState.batteryChargePercent)}%</strong>
          </span>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span>
            VITESSE: <strong className="text-white">{telemetry.vehicleSpeedKmh}</strong> km/h
          </span>
        </div>
      </div>

      {/* Shift Interlock Warning Banner */}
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

      {/* Main Unified Control Dock Surface */}
      <div className="bg-[#0D1117]/95 border border-slate-800 rounded-lg shadow-2xl overflow-hidden">
        {/* Dock Sub-Navigation Bar & Quick Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-800/90 bg-[#090B0E]/90">
          {/* 4 Functional Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto autolab-scroll" role="tablist" aria-label="Panneaux du simulateur">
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
              <span>Modes & Poste de Pilotage</span>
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
              <span>Flux Énergétique — تدفق الطاقة</span>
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
              <span>Composants 3D ({VEHICLE_COMPONENTS.length})</span>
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
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => onUpdateState({ xrayMode: !simState.xrayMode })}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                simState.xrayMode
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
              title="Activer le châssis transparent Rayons-X"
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
              <span className="hidden sm:inline">
                {simState.hideExteriorBody ? 'Afficher Carrosserie' : 'Masquer Carrosserie'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateState({ headlightsOn: !simState.headlightsOn })}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                simState.headlightsOn
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
              title="Allumer ou éteindre les phares Matrix LED"
            >
              <Sun className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Phares LED</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateState({ autoRotate360: !simState.autoRotate360 })}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                simState.autoRotate360
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
              title="Rotation 360° automatique du véhicule"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>360°</span>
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
              <span className="hidden sm:inline">
                {simState.isolatedComponentId ? 'Quitter Isolation' : 'Isoler Pièce'}
              </span>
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
              className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
              title="Réinitialiser la vue et l'assemblage"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Reset</span>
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

        {/* ======================== TAB 1: 4 DRIVING MODES & ADVANCED SIMULATION CONTROLS ======================== */}
        {activeTab === 'controls' && (
          <div className="p-3.5 flex flex-col gap-3 max-h-[360px] overflow-y-auto autolab-scroll">
            {/* Row 1: The 4 Dedicated Interactive Driving Mode Buttons + Energy Flow Legend + Live Power Split */}
            <div className="p-2.5 rounded-lg bg-[#090B0E]/90 border border-slate-800/90 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
              {/* Left: 4 Dedicated Driving Mode Buttons (THERMIQUE, ÉLECTRIQUE, HYBRIDE, RÉGÉNÉRATION) */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Modes de conduite hybride">
                <span className="text-xs font-semibold text-slate-300 mr-1 whitespace-nowrap">
                  Mode de Conduite :
                </span>
                {DRIVING_MODES.map((m) => {
                  const isActive = simState.hybridMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        onUpdateState({
                          hybridMode: m.id,
                          engineRunning: true,
                          brakePedal: m.id === 'regeneration' ? Math.max(35, simState.brakePedal) : 0,
                        })
                      }
                      className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all flex items-center gap-2 whitespace-nowrap ${
                        isActive
                          ? m.activeClass
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      <span>{m.labelFr}</span>
                      <span className="text-[11px] opacity-90 font-normal" dir="rtl">
                        {m.labelAr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Center: Color Legend for 3D Energy Flows (Flux énergétique — تدفق الطاقة) */}
              <div className="flex flex-wrap items-center gap-3 text-[11px] px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800">
                <span className="font-semibold text-slate-300">Légende Flux 3D :</span>
                <span className="flex items-center gap-1.5 text-amber-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  <span>Orange : Thermique / Mécanique</span>
                </span>
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
                  <span>Bleu : Énergie Électrique HV</span>
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                  <span>Vert : Régénération → Batterie</span>
                </span>
              </div>

              {/* Right: Live Bilingual Mode Status & Contribution Bar */}
              <div className="flex-1 min-w-[230px] flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-amber-400 flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    <span>Thermique: {telemetry.thermalContributionPercent}%</span>
                  </span>
                  <span
                    className={`flex items-center gap-1 ${
                      telemetry.regenerativeFlowActive ? 'text-emerald-400' : 'text-cyan-400'
                    }`}
                  >
                    <Zap className="w-3 h-3" />
                    <span>
                      {telemetry.regenerativeFlowActive
                        ? 'Recharge HV (Régénération)'
                        : `Électrique: ${telemetry.electricContributionPercent}%`}
                    </span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden flex">
                  {telemetry.regenerativeFlowActive ? (
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: '100%' }}
                    />
                  ) : (
                    <>
                      <div
                        className="h-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${telemetry.thermalContributionPercent}%` }}
                      />
                      <div
                        className="h-full bg-cyan-400 transition-all duration-300"
                        style={{ width: `${telemetry.electricContributionPercent}%` }}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Row 2: 4-Column Advanced Simulation Controls Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Column 1 (3 cols): Power Toggle + Acceleration Control (Accélération — التسارع) */}
              <div className="md:col-span-3 flex flex-col gap-2 pr-2 md:border-r md:border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateState({ engineRunning: !simState.engineRunning })}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded font-semibold text-xs transition-colors whitespace-nowrap ${
                      simState.engineRunning
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{simState.engineRunning ? 'SYSTÈME ON' : 'DÉMARRER'}</span>
                  </button>
                  <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-xs font-mono tabular-nums text-white flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>{telemetry.vehicleSpeedKmh} km/h</span>
                  </div>
                </div>

                {/* Acceleration Control (Accélération — التسارع) */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <label htmlFor="slider-acceleration" className="text-slate-200 font-medium">
                      Accélération — التسارع
                    </label>
                    <span className="font-mono tabular-nums text-[#38BDF8] font-semibold">
                      {simState.accelerationPercent}% · {simState.targetRpm} rpm
                    </span>
                  </div>
                  <input
                    id="slider-acceleration"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={simState.accelerationPercent}
                    onChange={(e) => handleAccelerationChange(Number(e.target.value))}
                    className="w-full autolab-slider"
                  />
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
                    <span className="text-amber-400">
                      Moteur Therm: {telemetry.effectiveEngineRpm} rpm
                    </span>
                    <span className="text-cyan-400">
                      Moteur Élec: {telemetry.electricMotorRpm} rpm
                    </span>
                  </div>
                </div>
              </div>

              {/* Column 2 (3 cols): HV Battery Level (Batterie HV — البطارية عالية الجهد) & Brake/Regen */}
              <div className="md:col-span-3 flex flex-col gap-2 pr-2 md:border-r md:border-slate-800">
                {/* HV Battery State of Charge Indicator & Control */}
                <div className="p-2 rounded bg-slate-900/90 border border-slate-800">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-200 font-medium flex items-center gap-1">
                      <BatteryCharging
                        className={`w-3.5 h-3.5 ${
                          telemetry.regenerativeFlowActive ? 'text-emerald-400' : 'text-cyan-400'
                        }`}
                      />
                      <span>Batterie HV — البطارية</span>
                    </span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        telemetry.regenerativeFlowActive ? 'text-emerald-400' : 'text-cyan-300'
                      }`}
                    >
                      {Math.round(simState.batteryChargePercent)}%
                      {telemetry.batteryDeltaRatePerSec > 0
                        ? ' (En charge ⚡)'
                        : telemetry.batteryDeltaRatePerSec < 0
                        ? ' (Traction)'
                        : ''}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        telemetry.regenerativeFlowActive ? 'bg-emerald-400' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${Math.round(simState.batteryChargePercent)}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mt-1">
                    {telemetry.batteryStateStatusFr}
                  </div>
                </div>

                {/* Brake & Regenerative Recovery Slider */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <label htmlFor="slider-brake" className="text-slate-300 font-medium">
                      Freinage & Régénération
                    </label>
                    <span className="font-mono tabular-nums text-emerald-400 font-semibold">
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

              {/* Column 3 (3 cols): Vehicle Speed & Transmission (Vitesse — السرعة / Transmission — ناقل الحركة) */}
              <div className="md:col-span-3 flex flex-col gap-2 pr-2 md:border-r md:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium">
                    Vitesse — السرعة ({telemetry.vehicleSpeedKmh} km/h)
                  </span>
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
                        className={`py-1 rounded text-xs font-mono font-semibold border transition-colors ${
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

                {/* Clutch Slider */}
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-0.5">
                    <label htmlFor="slider-clutch" className="text-slate-300">
                      Pédale d’Embrayage (القابض)
                    </label>
                    <span className="font-mono tabular-nums text-amber-400">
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
              </div>

              {/* Column 4 (3 cols): Steering, Suspension & Exploded View */}
              <div className="md:col-span-3 flex flex-col gap-2">
                <div>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <label htmlFor="slider-steering" className="text-slate-300 font-medium">
                      Direction (Volant)
                    </label>
                    <span className="font-mono tabular-nums text-[#38BDF8]">
                      {simState.steeringAngleDeg > 0
                        ? `+${simState.steeringAngleDeg}° (G)`
                        : simState.steeringAngleDeg < 0
                        ? `${simState.steeringAngleDeg}° (D)`
                        : '0° (Centre)'}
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

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11px] text-slate-400">Suspension :</span>
                  <div className="flex items-center gap-1">
                    {[
                      { label: 'Lisse', val: 0 },
                      { label: 'Ondulé', val: 45 },
                      { label: 'Chocs', val: 95 },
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
          </div>
        )}

        {/* ======================== TAB 2: HYBRID ENERGY FLOW (FLUX ÉNERGÉTIQUE — تدفق الطاقة) ======================== */}
        {activeTab === 'drivetrain' && (
          <div className="p-3.5 flex flex-col gap-3 max-h-[340px] overflow-y-auto autolab-scroll">
            {/* Header & 3D Energy Pulse Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-semibold text-white">
                  Flux énergétique — تدفق الطاقة (Simulation Conceptuelle Hybride)
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-medium text-[11px]">
                  {telemetry.hybridOperatingStatusFr}
                </span>
              </div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simState.powerFlowVisible}
                  onChange={(e) => onUpdateState({ powerFlowVisible: e.target.checked })}
                  className="rounded border-slate-700"
                />
                <span>Afficher les flèches de flux énergétique 3D</span>
              </label>
            </div>

            {/* Dual Hybrid Power Sources Visual Diagram: Orange Thermal Path + Blue/Emerald Electric Path -> Drivetrain */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 text-xs">
              {/* Path A (4 cols): Gasoline / Thermal Energy Source (Orange #F59E0B) */}
              <div
                className={`lg:col-span-4 p-2.5 rounded-lg border flex flex-col gap-2 ${
                  telemetry.thermalFlowActive
                    ? 'bg-amber-950/30 border-amber-500/60'
                    : 'bg-slate-900/50 border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-300 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    <span>1. Circuit Thermique — المحرك الحراري</span>
                  </span>
                  <span className="font-mono text-[11px] text-amber-300">
                    {telemetry.thermalFlowActive
                      ? `ACTIF (${telemetry.thermalContributionPercent}%)`
                      : 'INACTIF (0%)'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectComponent('fuel_tank', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.thermalFlowActive
                        ? 'bg-amber-950/60 border-amber-500/70 text-amber-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Réservoir carburant</div>
                    <div className="text-[10px] text-amber-300 mt-0.5" dir="rtl">
                      خزان الوقود
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectComponent('engine_block', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.thermalFlowActive
                        ? 'bg-amber-950/60 border-amber-500/70 text-amber-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Moteur thermique</div>
                    <div className="font-mono text-[10px] text-amber-400 mt-0.5">
                      {telemetry.effectiveEngineRpm} tr/min
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectComponent('exhaust_system', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.thermalFlowActive
                        ? 'bg-amber-950/60 border-amber-500/70 text-amber-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Échappement</div>
                    <div className="text-[10px] text-amber-300 mt-0.5" dir="rtl">
                      نظام العادم
                    </div>
                  </button>
                </div>
              </div>

              {/* Path B (4 cols): Electric & Regenerative Energy Source (Blue #06B6D4 / Emerald #10B981) */}
              <div
                className={`lg:col-span-4 p-2.5 rounded-lg border flex flex-col gap-2 ${
                  telemetry.regenerativeFlowActive
                    ? 'bg-emerald-950/30 border-emerald-500/60'
                    : telemetry.electricFlowActive
                    ? 'bg-cyan-950/30 border-cyan-500/60'
                    : 'bg-slate-900/50 border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-semibold flex items-center gap-1.5 ${
                      telemetry.regenerativeFlowActive ? 'text-emerald-300' : 'text-cyan-300'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>
                      {telemetry.regenerativeFlowActive
                        ? '2. Régénération — استرجاع الطاقة'
                        : '2. Circuit Électrique — المحرك الكهربائي'}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-cyan-300">
                    {telemetry.regenerativeFlowActive
                      ? 'RECHARGE HV'
                      : telemetry.electricFlowActive
                      ? `ACTIF (${telemetry.electricContributionPercent}%)`
                      : 'INACTIF (0%)'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectComponent('hybrid_battery', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.electricFlowActive || telemetry.regenerativeFlowActive
                        ? 'bg-cyan-950/60 border-cyan-500/70 text-cyan-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Batterie HV</div>
                    <div className="text-[10px] text-cyan-300 mt-0.5">
                      {Math.round(simState.batteryChargePercent)}% · البطارية
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectComponent('power_control_unit', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.electricFlowActive || telemetry.regenerativeFlowActive
                        ? 'bg-cyan-950/60 border-cyan-500/70 text-cyan-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Onduleur PCU</div>
                    <div className="text-[10px] text-cyan-300 mt-0.5">Conversion DC/AC</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectComponent('electric_motor', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.electricFlowActive || telemetry.regenerativeFlowActive
                        ? 'bg-cyan-950/60 border-cyan-500/70 text-cyan-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Moteur électrique</div>
                    <div className="font-mono text-[10px] text-cyan-300 mt-0.5">
                      {telemetry.electricMotorRpm} rpm
                    </div>
                  </button>
                </div>
              </div>

              {/* Path C (4 cols): Mechanical Coupling, Transmission & Wheels */}
              <div className="lg:col-span-4 p-2.5 rounded-lg bg-slate-900/80 border border-slate-700/80 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">
                    3. Transmission & Roues — ناقل الحركة والعجلات
                  </span>
                  <span className="font-mono text-[11px] text-[#38BDF8]">
                    {telemetry.vehicleSpeedKmh} km/h
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectComponent('manual_gearbox', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.powerTransferActive
                        ? 'bg-sky-950/60 border-sky-500/70 text-slate-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">
                      Transmission ({simState.gear})
                    </div>
                    <div className="font-mono text-[10px] text-[#38BDF8] mt-0.5">
                      Ratio {GEAR_SPECS[simState.gear].ratio}:1
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectComponent('differential', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.powerTransferActive
                        ? 'bg-sky-950/60 border-sky-500/70 text-slate-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Différentiel</div>
                    <div className="font-mono text-[10px] text-[#38BDF8] mt-0.5">
                      Pont 3.94:1
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectComponent('wheels_tires', true)}
                    className={`p-2 rounded border text-left transition-colors ${
                      telemetry.powerTransferActive
                        ? 'bg-sky-950/60 border-sky-500/70 text-slate-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-semibold text-[11px] text-white truncate">Roues — العجلات</div>
                    <div className="font-mono text-[10px] text-[#38BDF8] mt-0.5">
                      {telemetry.wheelRpm} rpm
                    </div>
                  </button>
                </div>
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
                  <span className="font-mono text-[11px] text-amber-400">
                    {telemetry.effectiveEngineRpm > 0 ? c.strokePhaseFr : 'Inactif (Mode Élec / Régén)'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================== TAB 3: EDUCATIONAL COMPONENT FICHA (FR / AR / EN) ======================== */}
        {activeTab === 'ficha' && (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 max-h-[320px] overflow-y-auto autolab-scroll">
            {/* Left (4 cols): Component Browser by System Category */}
            <div className="lg:col-span-4 flex flex-col gap-2 pr-2 lg:border-r lg:border-slate-800">
              <div className="flex flex-col gap-1">
                <label htmlFor="category-select" className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                  Filtrer par Système Mécanique & Hybride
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
                      <span className={`text-[10px] whitespace-nowrap ${isSel ? 'text-sky-100' : 'text-slate-400'}`} dir="rtl">
                        {getArabicComponentLabel(comp.id)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right (8 cols): Complete Educational Technical Sheet in French + Arabic + English */}
            <div className="lg:col-span-8 flex flex-col gap-2.5 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-2">
                <div>
                  <div className="text-[11px] text-[#38BDF8] font-medium">
                    {selectedComponent.categoryLabelFr} · AR :{' '}
                    <span className="text-cyan-300" dir="rtl">
                      {getArabicComponentLabel(selectedComponent.id)}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white font-display">
                    {selectedComponent.name}
                  </h3>
                  <div className="text-xs text-slate-400">
                    FR : <span className="text-slate-200">{selectedComponent.frenchTechnicalName}</span> · EN :{' '}
                    <span className="text-slate-200 font-mono">{selectedComponent.englishTechnicalName}</span>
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
                  <div className="font-semibold text-white mb-1">Caractéristiques Conceptuelles</div>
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

        {/* ======================== TAB 4: LAB SECTIONS & PREDEFINED CAMERA ANGLES ======================== */}
        {activeTab === 'labs' && (
          <div className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7">
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Sections & Laboratoires Spécialisés (9 Modules)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  { id: 'home' as LabSectionId, label: '1. Accueil / Concept' },
                  { id: 'garage' as LabSectionId, label: '2. Garage 3D Studio' },
                  { id: 'hybrid' as LabSectionId, label: '3. Système Hybride' },
                  { id: 'engine' as LabSectionId, label: '4. Moteur Thermique' },
                  { id: 'transmission' as LabSectionId, label: '5. Embrayage & Boîte' },
                  { id: 'braking' as LabSectionId, label: '6. Freinage & Régén.' },
                  { id: 'suspension' as LabSectionId, label: '7. Suspension & Direction' },
                  { id: 'exploded' as LabSectionId, label: '8. Mode Vue Éclatée' },
                  { id: 'learning' as LabSectionId, label: '9. Centre d’Étude' },
                ].map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSelectLabSection(sec.id)}
                    className={`px-2.5 py-1.5 rounded text-xs font-medium border text-left transition-colors truncate ${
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
                    label: 'Architecture Hybride',
                    pos: [2.35, 1.45, 2.35] as [number, number, number],
                    target: [0.35, 0.42, 0] as [number, number, number],
                  },
                  {
                    label: 'Moteur Thermique',
                    pos: [2.05, 1.25, 1.45] as [number, number, number],
                    target: [1.25, 0.58, 0] as [number, number, number],
                  },
                  {
                    label: 'Moteur Électrique',
                    pos: [1.15, 0.92, 1.45] as [number, number, number],
                    target: [-0.18, 0.42, 0] as [number, number, number],
                  },
                  {
                    label: 'Batterie HV',
                    pos: [-0.25, 1.15, 1.95] as [number, number, number],
                    target: [-0.45, 0.25, 0] as [number, number, number],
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
                    className="px-2.5 py-1.5 rounded text-xs font-medium bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 text-slate-300 hover:text-white transition-colors truncate"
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
