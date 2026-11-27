import React, { useState } from 'react';
import { X, ArrowRight, BookOpen, Compass, Layers, CheckCircle2 } from 'lucide-react';
import {
  VEHICLE_COMPONENTS,
  LEARNING_MODULES,
  CATEGORY_LABELS_FR,
  ComponentCategory,
} from '../data/componentsData';
import { LabSectionId } from '../simulation/mechanics';

interface LearningAndHomeOverlayProps {
  mode: 'home' | 'learning';
  onCloseToGarage: () => void;
  onLaunchLab: (lab: LabSectionId, componentId?: string) => void;
}

export const LearningAndHomeOverlay: React.FC<LearningAndHomeOverlayProps> = ({
  mode,
  onCloseToGarage,
  onLaunchLab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredComponents = VEHICLE_COMPONENTS.filter((c) => {
    const matchesCat = selectedCategory === 'all' || c.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.frenchTechnicalName.toLowerCase().includes(q) ||
      c.englishTechnicalName.toLowerCase().includes(q) ||
      c.mainFunction.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  if (mode === 'home') {
    return (
      <div
        role="dialog"
        aria-label="Présentation AUTOLAB 3D"
        className="fixed inset-x-0 top-14 bottom-0 z-30 bg-[#090B0E]/92 overflow-y-auto autolab-scroll p-6 md:p-10 flex items-center justify-center"
      >
        <div className="max-w-5xl w-full bg-[#0D1117] border border-slate-800 rounded-xl p-6 md:p-10 shadow-2xl">
          <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <div className="text-xs text-[#38BDF8] font-medium tracking-wide">
                Laboratoire Virtuel d’Ingénierie Automobile · Simulation Cinématique Temps Réel
              </div>
              <h1
                className="text-2xl md:text-4xl font-bold text-white font-display mt-1"
                style={{ textWrap: 'balance' }}
              >
                AUTOLAB 3D — Plateforme Interactive de Simulation Mécanique Automobile
              </h1>
            </div>
            <button
              type="button"
              onClick={onCloseToGarage}
              aria-label="Fermer la présentation et accéder au Garage 3D"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-sm md:text-base text-slate-300 leading-relaxed mt-5 max-w-3xl">
            Explorez l’architecture complète d’une automobile moderne en 3D temps réel. Manipulez le
            régime moteur, l’embrayage à diaphragme, la boîte de vitesses manuelle à 6 rapports, le
            freinage hydraulique à disques ventilés, la direction d’Ackermann et la vue éclatée
            intégrale tout en observant les lois physiques et cinématiques associées.
          </p>

          {/* 6 Interactive Engineering Lab Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-7">
            {[
              {
                id: 'garage' as LabSectionId,
                compId: 'front_hood',
                num: '01.',
                title: 'Garage 3D & Rayons-X',
                desc: 'Inspection extérieure et intérieure complète, mode Rayons-X transparent, isolation de 25 sous-ensembles et chaîne cinématique.',
              },
              {
                id: 'engine' as LabSectionId,
                compId: 'pistons',
                num: '02.',
                title: 'Labo Moteur 4 Cylindres DOHC',
                desc: 'Cycle 4 temps synchronisé (1-3-4-2), pistons, bielles, vilebrequin, arbres à cames, 16 soupapes et courroie de distribution.',
              },
              {
                id: 'transmission' as LabSectionId,
                compId: 'clutch_disc',
                num: '03.',
                title: 'Embrayage & Boîte 6 Vitesses',
                desc: 'Volant moteur, disque de friction, plateau de pression, diaphragme, butée et boîte manuelle synchronisée (1-6, R, Neutre).',
              },
              {
                id: 'braking' as LabSectionId,
                compId: 'brake_calipers',
                num: '04.',
                title: 'Freinage Hydraulique à Disques',
                desc: 'Maître-cylindre tandem, circuit hydraulique (0–120 bar), étriers fixes 4 pistons, plaquettes et disques ventilés.',
              },
              {
                id: 'suspension' as LabSectionId,
                compId: 'steering_system',
                num: '05.',
                title: 'Suspension & Direction Ackermann',
                desc: 'Ressorts hélicoïdaux, amortisseurs télescopiques, triangles de suspension et direction à pignon-crémaillère (±35°).',
              },
              {
                id: 'exploded' as LabSectionId,
                compId: 'chassis',
                num: '06.',
                title: 'Vue Éclatée & Centre d’Étude',
                desc: 'Séparation progressive en 3D de tous les organes mécaniques et fiches pédagogiques bilingues Français / Anglais.',
              },
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onLaunchLab(card.id, card.compId)}
                className="text-left p-4 rounded-lg bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-500/60 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-[#38BDF8] font-semibold">
                    {card.num}
                  </div>
                  <h2 className="text-base font-bold text-white font-display mt-1 group-hover:text-[#38BDF8] transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                    {card.desc}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs font-medium text-[#38BDF8] mt-4">
                  <span>Ouvrir le simulateur</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>

          <div className="mt-7 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-400">
              Astuce : Cliquez directement sur n’importe quelle pièce 3D du véhicule pour afficher sa fiche technique et l’isoler.
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onLaunchLab('learning')}
                className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                Consulter le Centre d’Apprentissage
              </button>
              <button
                type="button"
                onClick={onCloseToGarage}
                className="px-5 py-2.5 rounded-lg bg-[#0EA5E9] hover:bg-sky-400 text-xs font-semibold text-white transition-colors flex items-center gap-2"
              >
                <Compass className="w-4 h-4" />
                <span>Entrer dans le Garage 3D Interactif</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ======================== LEARNING CENTER (CENTRE D'APPRENTISSAGE) ========================
  return (
    <div
      role="dialog"
      aria-label="Centre d'Apprentissage Automobile"
      className="fixed inset-x-0 top-14 bottom-0 z-30 bg-[#090B0E]/95 overflow-y-auto autolab-scroll p-6 md:p-10"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="text-xs text-[#38BDF8] font-medium">
              Cursus Pédagogique d’Ingénierie Mécanique · Théorie & Pratique 3D
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white font-display mt-1">
              Centre d’Apprentissage Automobile (Learning Center)
            </h1>
          </div>
          <button
            type="button"
            onClick={onCloseToGarage}
            className="px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-400 text-xs font-semibold text-white transition-colors flex items-center gap-2"
          >
            <span>Retour au Simulateur 3D</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section 1: 5 Engineering Modules with Formulas & Direct 3D Lab Launch */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-white font-display mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#38BDF8]" />
            <span>Chapitres Fondamentaux & Lois Mécaniques</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {LEARNING_MODULES.map((mod) => (
              <div
                key={mod.id}
                className="bg-[#0D1117] border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono text-[#38BDF8] font-semibold">
                      Chapitre {mod.number}
                    </span>
                    <span>{mod.subtitleEn}</span>
                  </div>
                  <h3 className="text-base font-bold text-white font-display mt-1">
                    {mod.titleFr}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mt-2">
                    {mod.summaryFr}
                  </p>

                  {/* Mathematical Formula Box */}
                  <div className="mt-3 p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-[11px] text-slate-400 font-medium">
                      {mod.formulaTitleFr}
                    </div>
                    <div className="font-mono text-xs text-[#38BDF8] font-semibold mt-1">
                      {mod.formulaExpression}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {mod.formulaExplanationFr}
                    </p>
                  </div>

                  {/* Key Takeaways */}
                  <ul className="mt-3 space-y-1.5">
                    {mod.keyTakeawaysFr.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onLaunchLab(mod.targetLab, mod.targetComponentId)}
                    className="px-3.5 py-1.5 rounded bg-[#0EA5E9] hover:bg-sky-400 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <span>Expérimenter en 3D</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Complete Interactive Encyclopedia of All 25 Vehicle Assemblies */}
        <div className="mt-10 pb-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-bold text-white font-display flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#38BDF8]" />
              <span>Encyclopédie Technique des Composants ({filteredComponents.length})</span>
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un composant (ex: vilebrequin, clutch...)"
                aria-label="Rechercher un composant mécanique"
                className="bg-[#0D1117] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 w-64"
              />
              <select
                aria-label="Filtrer par catégorie mécanique"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as ComponentCategory | 'all')}
                className="bg-[#0D1117] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
              >
                <option value="all">Toutes les catégories</option>
                {(Object.keys(CATEGORY_LABELS_FR) as ComponentCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS_FR[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredComponents.map((comp) => (
              <div
                key={comp.id}
                className="bg-[#0D1117] border border-slate-800 rounded-lg p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] text-[#38BDF8] font-medium">
                    {comp.categoryLabelFr}
                  </div>
                  <h3 className="text-base font-bold text-white font-display mt-0.5">
                    {comp.name}
                  </h3>
                  <div className="text-xs text-slate-400 mt-0.5">
                    FR : <span className="text-slate-200">{comp.frenchTechnicalName}</span> · EN :{' '}
                    <span className="text-slate-200 font-mono">{comp.englishTechnicalName}</span>
                  </div>

                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
                    <strong className="text-white">Fonction :</strong> {comp.mainFunction}
                  </p>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    <strong className="text-white">Principe :</strong> {comp.operatingPrinciple}
                  </p>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    <strong className="text-slate-200">Application :</strong> {comp.practicalExamples}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-mono text-slate-400 truncate">
                    {comp.technicalSpecs[0]}
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchLab('garage', comp.id)}
                    className="px-3 py-1 rounded bg-slate-800 hover:bg-[#0EA5E9] text-slate-200 hover:text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    Inspecter en 3D
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
