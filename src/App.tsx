/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  SimulationControlsState,
  GearPosition,
  LabSectionId,
  computeMechanicalTelemetry,
  validateGearTransition,
} from './simulation/mechanics';
import { VEHICLE_COMPONENTS } from './data/componentsData';
import { AutoLabViewport, CameraTargetPreset } from './components/AutoLabViewport';
import { BottomSimulationDock } from './components/BottomSimulationDock';
import { LearningAndHomeOverlay } from './components/LearningAndHomeOverlay';
import { engineAudio } from './simulation/soundEngine';

const DEFAULT_CAMERA: CameraTargetPreset = {
  position: [3.4, 1.85, 3.3],
  target: [0.15, 0.45, 0],
  timestamp: 0,
};

export default function App() {
  const [simState, setSimState] = useState<SimulationControlsState>({
    engineRunning: true,
    hybridMode: 'hybride',
    accelerationPercent: 26,
    batteryChargePercent: 78,
    headlightsOn: true,
    autoRotate360: false,
    targetRpm: 2400,
    clutchPedal: 0,
    brakePedal: 0,
    gear: '2',
    steeringAngleDeg: 0,
    suspensionBumpIntensity: 0,
    suspensionCompressionManual: 0,
    explodedViewFactor: 0,
    xrayMode: true,
    hideExteriorBody: false,
    isolatedComponentId: null,
    selectedComponentId: 'electric_motor',
    activeSection: 'hybrid',
    powerFlowVisible: true,
    soundEnabled: false,
  });

  const [cameraPreset, setCameraPreset] = useState<CameraTargetPreset | null>(DEFAULT_CAMERA);
  const [hoveredComponentId, setHoveredComponentId] = useState<string | null>(null);
  const [shiftWarning, setShiftWarning] = useState<string | null>(null);

  const telemetry = useMemo(() => computeMechanicalTelemetry(simState, 0), [simState]);

  // Conceptual dynamic HV battery charge/discharge simulation (bounded 15% - 95%)
  useEffect(() => {
    if (!simState.engineRunning || telemetry.batteryDeltaRatePerSec === 0) return;
    const timer = window.setInterval(() => {
      setSimState((prev) => {
        const nextCharge = Math.max(
          15,
          Math.min(95, Number((prev.batteryChargePercent + telemetry.batteryDeltaRatePerSec).toFixed(2)))
        );
        if (nextCharge === prev.batteryChargePercent) return prev;
        return { ...prev, batteryChargePercent: nextCharge };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [simState.engineRunning, telemetry.batteryDeltaRatePerSec]);

  // Synchronize Web Audio API procedural engine synthesizer
  useEffect(() => {
    engineAudio.update(
      simState.engineRunning && telemetry.effectiveEngineRpm > 0,
      telemetry.effectiveEngineRpm,
      simState.soundEnabled
    );
    return () => {
      engineAudio.stop();
    };
  }, [simState.engineRunning, telemetry.effectiveEngineRpm, simState.soundEnabled]);

  const handleUpdateState = useCallback((patch: Partial<SimulationControlsState>) => {
    setSimState((prev) => {
      const next = { ...prev, ...patch };
      if (patch.clutchPedal !== undefined && patch.clutchPedal >= 65) {
        setShiftWarning(null);
      }
      return next;
    });
  }, []);

  const handleApplyCameraPreset = useCallback(
    (pos: [number, number, number], target: [number, number, number]) => {
      setCameraPreset({
        position: pos,
        target,
        timestamp: Date.now(),
      });
    },
    []
  );

  const handleSelectComponent = useCallback(
    (componentId: string, focusCamera: boolean = false) => {
      const comp = VEHICLE_COMPONENTS.find((c) => c.id === componentId);
      setSimState((prev) => ({
        ...prev,
        selectedComponentId: componentId,
      }));
      if (focusCamera && comp) {
        handleApplyCameraPreset(comp.cameraPos, comp.cameraTarget);
      }
    },
    [handleApplyCameraPreset]
  );

  const handleAttemptGearShift = useCallback(
    (targetGear: GearPosition) => {
      const check = validateGearTransition(
        simState.gear,
        targetGear,
        simState.engineRunning,
        simState.clutchPedal,
        telemetry.vehicleSpeedKmh
      );
      if (!check.allowed) {
        setShiftWarning(check.reasonFr || 'Transition de vitesse verrouillée.');
        return;
      }
      setShiftWarning(null);
      setSimState((prev) => ({ ...prev, gear: targetGear }));
    },
    [simState.gear, simState.engineRunning, simState.clutchPedal, telemetry.vehicleSpeedKmh]
  );

  const handleSelectLabSection = useCallback(
    (section: LabSectionId, optionalCompId?: string) => {
      if (section === 'home' || section === 'learning') {
        setSimState((prev) => ({ ...prev, activeSection: section }));
        return;
      }

      if (section === 'garage') {
        const compId = optionalCompId || 'front_hood';
        const comp = VEHICLE_COMPONENTS.find((c) => c.id === compId);
        setSimState((prev) => ({
          ...prev,
          activeSection: 'garage',
          hideExteriorBody: false,
          xrayMode: false,
          isolatedComponentId: null,
          explodedViewFactor: 0,
          selectedComponentId: compId,
        }));
        if (comp && optionalCompId) {
          handleApplyCameraPreset(comp.cameraPos, comp.cameraTarget);
        } else {
          handleApplyCameraPreset([3.4, 1.85, 3.3], [0.15, 0.45, 0]);
        }
      } else if (section === 'hybrid') {
        const compId = optionalCompId || 'electric_motor';
        const comp = VEHICLE_COMPONENTS.find((c) => c.id === compId);
        setSimState((prev) => ({
          ...prev,
          activeSection: 'hybrid',
          hideExteriorBody: false,
          xrayMode: true,
          powerFlowVisible: true,
          isolatedComponentId: null,
          explodedViewFactor: 0,
          selectedComponentId: compId,
          engineRunning: true,
        }));
        if (comp && optionalCompId) {
          handleApplyCameraPreset(comp.cameraPos, comp.cameraTarget);
        } else {
          handleApplyCameraPreset([3.25, 1.75, 3.1], [0.15, 0.42, 0]);
        }
      } else if (section === 'engine') {
        const compId = optionalCompId || 'pistons';
        setSimState((prev) => ({
          ...prev,
          activeSection: 'engine',
          hideExteriorBody: true,
          xrayMode: false,
          isolatedComponentId: null,
          explodedViewFactor: 0,
          selectedComponentId: compId,
          engineRunning: true,
          hybridMode: 'hybride',
        }));
        handleApplyCameraPreset([2.05, 1.22, 1.38], [1.25, 0.58, 0]);
      } else if (section === 'transmission') {
        const compId = optionalCompId || 'clutch_disc';
        setSimState((prev) => ({
          ...prev,
          activeSection: 'transmission',
          hideExteriorBody: true,
          xrayMode: false,
          isolatedComponentId: null,
          explodedViewFactor: 0,
          selectedComponentId: compId,
          engineRunning: true,
        }));
        handleApplyCameraPreset([0.92, 0.88, 1.38], [0.45, 0.4, 0]);
      } else if (section === 'braking') {
        const compId = optionalCompId || 'brake_calipers';
        setSimState((prev) => ({
          ...prev,
          activeSection: 'braking',
          hideExteriorBody: true,
          xrayMode: false,
          isolatedComponentId: null,
          explodedViewFactor: 0,
          selectedComponentId: compId,
        }));
        handleApplyCameraPreset([1.92, 0.68, 1.58], [1.35, 0.35, 0.72]);
      } else if (section === 'suspension') {
        const compId = optionalCompId || 'steering_system';
        setSimState((prev) => ({
          ...prev,
          activeSection: 'suspension',
          hideExteriorBody: true,
          xrayMode: false,
          isolatedComponentId: null,
          explodedViewFactor: 0,
          selectedComponentId: compId,
          suspensionBumpIntensity: 45,
        }));
        handleApplyCameraPreset([1.95, 1.05, 1.65], [1.2, 0.45, 0.35]);
      } else if (section === 'exploded') {
        setSimState((prev) => ({
          ...prev,
          activeSection: 'exploded',
          hideExteriorBody: false,
          xrayMode: false,
          isolatedComponentId: null,
          explodedViewFactor: 75,
        }));
        handleApplyCameraPreset([3.9, 2.35, 3.8], [0, 0.55, 0]);
      }
    },
    [handleApplyCameraPreset]
  );

  const handleResetCamera = useCallback(() => {
    setSimState((prev) => ({
      ...prev,
      isolatedComponentId: null,
      explodedViewFactor: 0,
      autoRotate360: false,
    }));
    handleApplyCameraPreset([3.4, 1.85, 3.3], [0.15, 0.45, 0]);
  }, [handleApplyCameraPreset]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#090B0E] text-[#F1F5F9] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar Contract */}
      <header className="h-14 flex items-center justify-between gap-8 px-6 bg-[#090B0E]/95 border-b border-slate-800 z-30 shrink-0">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#garage"
          onClick={(e) => {
            e.preventDefault();
            handleSelectLabSection('home');
          }}
          className="text-lg font-bold tracking-tight text-white font-display whitespace-nowrap shrink-0"
        >
          AUTOLAB 3D
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Navigation principale des laboratoires"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
        >
          {[
            { id: 'hybrid' as LabSectionId, label: 'Système Hybride' },
            { id: 'garage' as LabSectionId, label: 'Garage 3D' },
            { id: 'engine' as LabSectionId, label: 'Moteur & Boîte' },
            { id: 'braking' as LabSectionId, label: 'Freinage & Châssis' },
            { id: 'learning' as LabSectionId, label: 'Centre d’Étude' },
          ].map((nav) => {
            const isActive =
              simState.activeSection === nav.id ||
              (nav.id === 'engine' && simState.activeSection === 'transmission') ||
              (nav.id === 'braking' && simState.activeSection === 'suspension');
            return (
              <a
                key={nav.id}
                href={`#${nav.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectLabSection(nav.id);
                }}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  isActive
                    ? 'text-white border-[#0EA5E9]'
                    : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                {nav.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleSelectLabSection(
                simState.activeSection === 'exploded' ? 'hybrid' : 'exploded'
              )
            }
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0EA5E9] hover:bg-sky-400 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {simState.explodedViewFactor > 0 ? 'Assembler Véhicule' : 'Vue Éclatée 3D'}
          </button>
        </div>
      </header>

      {/* Main Full-Bleed 3D WebGL Simulation Stage */}
      <main className="relative flex-1 w-full h-full overflow-hidden">
        <AutoLabViewport
          simState={simState}
          cameraPreset={cameraPreset}
          onSelectComponent={(id) => handleSelectComponent(id, false)}
          onHoverComponent={setHoveredComponentId}
        />

        {/* Home Overview or Learning Center Modal Overlay when active */}
        {(simState.activeSection === 'home' || simState.activeSection === 'learning') && (
          <LearningAndHomeOverlay
            mode={simState.activeSection}
            onCloseToGarage={() => handleSelectLabSection('hybrid')}
            onLaunchLab={(lab, compId) => handleSelectLabSection(lab, compId)}
          />
        )}

        {/* Unified Collapsible Bottom Control Dock */}
        <BottomSimulationDock
          simState={simState}
          telemetry={telemetry}
          shiftWarning={shiftWarning}
          hoveredComponentId={hoveredComponentId}
          onUpdateState={handleUpdateState}
          onAttemptGearShift={handleAttemptGearShift}
          onSelectComponent={handleSelectComponent}
          onSelectLabSection={(sec) => handleSelectLabSection(sec)}
          onResetCamera={handleResetCamera}
          onApplyCameraPreset={handleApplyCameraPreset}
          onToggleFullscreen={handleToggleFullscreen}
        />
      </main>
    </div>
  );
}
