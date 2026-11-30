/**
 * Complete Bilingual (French / English) Automotive & Hybrid Component Encyclopedia
 * & 3D Assembly Metadata for AUTOLAB 3D — Hybrid Vehicle Concept (Gasoline + Electric).
 */

export type ComponentCategory =
  | 'hybrid'
  | 'engine'
  | 'exterior'
  | 'clutch'
  | 'transmission'
  | 'drivetrain'
  | 'braking'
  | 'suspension_steering'
  | 'auxiliary';

export interface VehicleComponentInfo {
  id: string;
  name: string; // Primary display name
  frenchTechnicalName: string;
  englishTechnicalName: string;
  category: ComponentCategory;
  categoryLabelFr: string;
  mainFunction: string;
  operatingPrinciple: string;
  connectedComponents: string[];
  practicalExamples: string;
  technicalSpecs: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  explodeVector: [number, number, number]; // [dx, dy, dz] at 100% exploded view
}

export const CATEGORY_LABELS_FR: Record<ComponentCategory, string> = {
  hybrid: 'Système Hybride (Moteur Électrique & Batterie HV)',
  engine: 'Moteur Thermique Essence (المحرك الحراري)',
  clutch: 'Système d’Embrayage (القابض)',
  transmission: 'Transmission & Boîte (ناقل الحركة)',
  drivetrain: 'Chaîne Cinématique & Pont (نقل الحركة)',
  braking: 'Freinage & Régénération (الكبح واسترجاع الطاقة)',
  suspension_steering: 'Suspension & Direction (التعليق والتوجيه)',
  exterior: 'Carrosserie & Châssis (الهيكل والشاسيه)',
  auxiliary: 'Carburant, Refroidissement & Échappement (الوقود والعادم)',
};

export const ARABIC_COMPONENT_LABELS: Record<string, string> = {
  electric_motor: 'المحرك الكهربائي',
  hybrid_battery: 'البطارية عالية الجهد',
  power_control_unit: 'وحدة التحكم في الطاقة الهجينة',
  engine_block: 'المحرك الحراري',
  pistons: 'المكابس',
  connecting_rods: 'أذرع التوصيل',
  crankshaft: 'عمود المرفق',
  camshaft: 'عمود الحدبات المزدوج',
  valves: 'صمامات السحب والعادم',
  timing_belt: 'حزام / سلسلة التوقيت',
  flywheel: 'حذافة المحرك',
  clutch_disc: 'قرص القابض',
  pressure_plate: 'قرص الضغط',
  diaphragm_spring: 'نابض الحجاب الحاجز',
  release_bearing: 'محمل تحرير القابض',
  clutch_pedal: 'دواسة القابض',
  manual_gearbox: 'علبة التروس اليدوية (ناقل الحركة)',
  gear_shafts: 'أعمدة التروس والمزامنات',
  driveshaft: 'عمود نقل الحركة الطولي',
  differential: 'الترس التفاضلي الخلفي',
  brake_master_cylinder: 'الأسطوانة الرئيسية والدائرة الهيدروليكية',
  brake_calipers: 'ملاقط الفرامل',
  brake_pads: 'تيل الفرامل',
  brake_discs: 'أقراص الفرامل المهواة',
  suspension_arms: 'أذرع نظام التعليق',
  springs: 'النوابض اللولبية',
  shock_absorbers: 'ممتصات الصدمات الهيدروليكية',
  steering_system: 'نظام التوجيه (أكرمان)',
  cooling_radiator: 'مشعاع التبريد الأمامي',
  battery: 'البطارية المساعدة 12V',
  fuel_tank: 'خزان الوقود',
  exhaust_system: 'نظام العادم والمحول الحفاز',
  front_hood: 'غطاء المحرك الأمامي',
  bumpers: 'المصدات والهيكل الديناميكي',
  doors: 'الأبواب والمقصورة الداخلية',
  windows: 'الزجاج البانورامي والسقف',
  lights: 'المصابيح الأمامية والخلفية LED',
  wheels_tires: 'العجلات والإطارات',
  side_mirrors: 'المرايا الجانبية',
  trunk: 'صندوق الأمتعة الخلفي',
  chassis: 'الشاسيه الأحادي الهجين',
};

export function getArabicComponentLabel(id: string): string {
  return ARABIC_COMPONENT_LABELS[id] || 'مكون ميكانيكي هجين';
}

export const VEHICLE_COMPONENTS: VehicleComponentInfo[] = [
  // ======================== 0. HYBRID SYSTEM (ELECTRIC + POWER MANAGEMENT) ========================
  {
    id: 'electric_motor',
    name: 'Moteur électrique — المحرك الكهربائي',
    frenchTechnicalName: 'Machine électrique synchrone réversible (Moteur-Générateur Hybride)',
    englishTechnicalName: 'Hybrid Electric Traction Motor-Generator Unit (MGU)',
    category: 'hybrid',
    categoryLabelFr: 'Système Hybride (Moteur Électrique & Batterie HV)',
    mainFunction:
      'Assure la propulsion électrique seule (Mode ÉLECTRIQUE) ou en synergie avec le moteur thermique (Mode HYBRIDE), et fonctionne en générateur lors du freinage régénératif (Mode RÉGÉNÉRATION).',
    operatingPrinciple:
      'En mode traction, le courant alternatif triphasé délivré par l’unité PCU depuis la Batterie HV crée un champ magnétique tournant dans le stator qui entraîne le rotor couplé à la transmission. En mode Régénération, la rotation des roues entraîne le rotor pour produire de l’électricité et recharger la Batterie HV.',
    connectedComponents: [
      'Batterie HV — البطارية عالية الجهد',
      'Unité de Gestion Énergétique (PCU)',
      'Transmission — ناقل الحركة',
      'Arbre de Transmission Longitudinal',
    ],
    practicalExamples:
      'En Mode ÉLECTRIQUE, seul ce moteur propulse la voiture (flux bleu). En Mode HYBRIDE, il combine son couple avec le moteur thermique (flux bleu + orange). En Mode RÉGÉNÉRATION, il récupère l’énergie cinétique des roues vers la Batterie HV.',
    technicalSpecs: [
      'Architecture : Simulation Conceptuelle Hybride (Thermique + Électrique)',
      'Fonctionnement : Réversible (Moteur de traction & Générateur régénératif)',
      'Flux énergétique : Bleu (Traction électrique) / Émeraude-Bleu (Régénération)',
    ],
    cameraPos: [0.55, 0.95, 1.45],
    cameraTarget: [-0.15, 0.38, 0],
    explodeVector: [-0.25, 0.55, -0.65],
  },
  {
    id: 'hybrid_battery',
    name: 'Batterie HV — البطارية عالية الجهد',
    frenchTechnicalName: 'Pack de batterie haute tension (HV) rechargeable intégré au châssis',
    englishTechnicalName: 'High-Voltage (HV) Rechargeable Hybrid Battery Pack',
    category: 'hybrid',
    categoryLabelFr: 'Système Hybride (Moteur Électrique & Batterie)',
    mainFunction:
      'Stocke l’énergie électrique destinée au moteur électrique de traction et récupère l’énergie cinétique convertie lors du freinage régénératif.',
    operatingPrinciple:
      'Ensemble de modules électrochimiques logés dans un carter structurel abaissant le centre de gravité du véhicule. Gérée en temps réel pour alterner les cycles de décharge (propulsion électrique / assistance hybride) et de recharge (freinage régénératif / moteur).',
    connectedComponents: [
      'Unité de Gestion Énergétique (PCU)',
      'Moteur Électrique de Traction / Générateur',
      'Châssis Monocoque',
    ],
    practicalExamples:
      'Lorsque le conducteur actionne la pédale de frein, le flux d’énergie s’inverse depuis les roues vers la batterie hybride pour recharger les cellules au lieu de dissiper toute l’énergie en chaleur.',
    technicalSpecs: [
      'Concept : Système de stockage énergétique hybride rechargeable en roulage',
      'Implantation : Plancher central bas (optimisation de la répartition des masses)',
      'Liaison : Câblage haute tension isolé vers l’unité de puissance',
    ],
    cameraPos: [-0.2, 1.15, 1.95],
    cameraTarget: [-0.45, 0.25, 0],
    explodeVector: [-0.45, -0.65, 0],
  },
  {
    id: 'power_control_unit',
    name: 'Unité de Gestion Énergétique (PCU)',
    frenchTechnicalName: 'Onduleur-convertisseur et calculateur de gestion hybride intelligente',
    englishTechnicalName: 'Intelligent Hybrid Power Control Unit (PCU & Inverter)',
    category: 'hybrid',
    categoryLabelFr: 'Système Hybride (Moteur Électrique & Batterie)',
    mainFunction:
      'Orchestre automatiquement la répartition de puissance entre le moteur thermique à essence et le moteur électrique, et convertit le courant continu (DC) de la batterie en courant alternatif (AC) pour le moteur électrique.',
    operatingPrinciple:
      'Analyse en continu la demande de régime, le rapport engagé, l’état de la batterie et la pression de freinage pour basculer instantanément entre le mode 100 % Électrique, le mode Hybride Combiné et la Régénération au freinage.',
    connectedComponents: [
      'Batterie Hybride Rechargeable',
      'Moteur Électrique de Traction / Générateur',
      'Bloc Moteur (4 Cylindres)',
      'Batterie Auxiliaire & Réseau de Bord',
    ],
    practicalExamples:
      'En mode « Gestion Auto Hybride », le calculateur coupe automatiquement le moteur thermique à bas régime et le réactive dès que la demande de puissance augmente.',
    technicalSpecs: [
      'Conversion : Courant Continu (DC Batterie) ↔ Courant Alternatif Triphasé (AC Moteur)',
      'Modes gérés : Auto Intelligent, Électrique (EV), Hybride Combiné, Régénération',
      'Statut : Concept de gestion électronique hybride',
    ],
    cameraPos: [1.65, 1.25, 1.45],
    cameraTarget: [1.05, 0.68, -0.42],
    explodeVector: [0.35, 0.85, -0.65],
  },

  // ======================== 1. EXTERIOR & CHASSIS ========================
  {
    id: 'front_hood',
    name: 'Capot Avant Aérodynamique',
    frenchTechnicalName: 'Capot avant profilé à nervures aérodynamiques',
    englishTechnicalName: 'Sculpted Aerodynamic Front Hood / Bonnet',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Protège le compartiment accueillant le moteur thermique et l’électronique de puissance hybride, canalise le flux d’air frontal et permet l’accès de maintenance.',
    operatingPrinciple:
      'Panneau sculpté à double courbure monté sur charnières articulées et doté de nervures structurelles guidant l’écoulement laminaire de l’air vers le pare-brise.',
    connectedComponents: ['Châssis Monocoque', 'Pare-chocs Avant & Arrière', 'Bloc Moteur (4 Cylindres)'],
    practicalExamples:
      'En activant le mode Rayons-X ou la Vue Éclatée, le capot révèle la cohabitation entre le moteur thermique 4 cylindres et l’unité de gestion hybride.',
    technicalSpecs: [
      'Conception : Profil aérodynamique Concept Hybride',
      'Finition : Peinture métallisée multicouche à vernis clearcoat PBR',
    ],
    cameraPos: [2.8, 1.9, 2.6],
    cameraTarget: [1.2, 0.85, 0],
    explodeVector: [0.6, 1.45, 0],
  },
  {
    id: 'bumpers',
    name: 'Pare-chocs & Carrosserie Aérodynamique',
    frenchTechnicalName: 'Boucliers avant à lame aérodynamique, ailes galbées et diffuseur arrière',
    englishTechnicalName: 'Aerodynamic Front Fascia, Sculpted Fenders & Rear Diffuser',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Assurent l’efficacité aérodynamique du véhicule hybride, alimentent en air frais les échangeurs thermiques et absorbent l’énergie en cas d’impact.',
    operatingPrinciple:
      'Le bouclier avant intègre une lame directrice (splitter) et des prises d’air de refroidissement, tandis que le bouclier arrière canalise l’air sous le soubassement via un diffuseur profilé.',
    connectedComponents: ['Châssis Monocoque', 'Radiateur de Refroidissement', 'Phares Avant & Feux Arrière'],
    practicalExamples:
      'La réduction de la traînée aérodynamique optimise directement l’efficacité énergétique globale en mode thermique comme en mode électrique.',
    technicalSpecs: [
      'Éléments : Bouclier avant à splitter, passages de roues galbés, jupes latérales, diffuseur arrière',
      'Style : Concept Coupé Grand Tourisme Hybride',
    ],
    cameraPos: [3.6, 1.2, 2.4],
    cameraTarget: [1.8, 0.5, 0],
    explodeVector: [1.4, 0.1, 0],
  },
  {
    id: 'doors',
    name: 'Portières Latérales & Habitacle',
    frenchTechnicalName: 'Portières sculptées à poignées affleurantes et cockpit intérieur',
    englishTechnicalName: 'Sculpted Flush-Handle Doors & Interior Cockpit',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Assurent l’accès au poste de conduite ergonomique tout en garantissant la continuité aérodynamique des flancs et la sécurité latérale.',
    operatingPrinciple:
      'Flancs galbés avec poignées affleurantes réduisant les turbulences latérales, encadrant un habitacle équipé de sièges baquets, d’une console centrale et d’une planche de bord numérique.',
    connectedComponents: ['Châssis Monocoque', 'Vitrages & Pavillon Fastback', 'Rétroviseurs Extérieurs'],
    practicalExamples:
      'À travers les vitrages ou en mode Rayons-X, on distingue le poste de pilotage, les sièges, le volant, le levier de boîte et le pédalier.',
    technicalSpecs: [
      'Architecture : Portières profilées avec renforts latéraux et intérieur visible',
      'Poignées : Affleurantes chromées aérodynamiques',
    ],
    cameraPos: [0.4, 1.6, 3.6],
    cameraTarget: [0, 0.8, 0.8],
    explodeVector: [0, 0.25, 1.4],
  },
  {
    id: 'windows',
    name: 'Vitrages & Pavillon Fastback',
    frenchTechnicalName: 'Pare-brise panoramique, montants A/B/C et lunette arrière Fastback',
    englishTechnicalName: 'Panoramic Laminated Glass Canopy & Fastback Roofline',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Offrent une visibilité panoramique sur l’extérieur, permettent d’observer l’habitacle et contribuent à la silhouette aérodynamique fluide.',
    operatingPrinciple:
      'Surfaces vitrées galbées à haute transmission optique encadrées par des arches de pavillon profilées rejoignant le coffre arrière en ligne continue.',
    connectedComponents: ['Châssis Monocoque', 'Portières Latérales & Habitacle'],
    practicalExamples:
      'Le traitement optique PBR restitue à la fois les reflets de l’environnement studio et la transparence sur le volant et les sièges.',
    technicalSpecs: [
      'Matériau : Verre feuilleté optique PBR (indice de réfraction IOR 1.52)',
      'Profil : Arche de toit Fastback aérodynamique',
    ],
    cameraPos: [1.8, 2.2, 2.8],
    cameraTarget: [0.2, 1.15, 0],
    explodeVector: [0, 1.35, 0],
  },
  {
    id: 'lights',
    name: 'Phares Avant LED & Bandeau Lumineux Arrière',
    frenchTechnicalName: 'Optiques avant à signature LED diurne et bandeau de feux arrière continu',
    englishTechnicalName: 'Signature LED Headlights & Full-Width Rear Lightbar',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Assurent l’éclairage haute précision de la route et affirment l’identité visuelle technologique du concept hybride, avec allumage dynamique des feux stop au freinage.',
    operatingPrinciple:
      'Projecteurs avant multi-lentilles doublés d’une signature lumineuse cyan/blanche et bandeau LED arrière intégral dont l’intensité augmente instantanément lors de l’appui sur la pédale de frein.',
    connectedComponents: ['Batterie Auxiliaire & Réseau de Bord', 'Pare-chocs & Carrosserie Aérodynamique', 'Pédale, Maître-Cylindre & Circuit Hydraulique'],
    practicalExamples:
      'Utilisez la commande « Phares LED » du poste de simulation ou appuyez sur la pédale de frein pour observer la variation d’intensité des optiques.',
    technicalSpecs: [
      'Avant : Double projecteur optique + lame lumineuse diurne LED',
      'Arrière : Bandeau lumineux transversal + feux stop réactifs',
    ],
    cameraPos: [3.2, 1.1, 1.8],
    cameraTarget: [1.8, 0.65, 0.55],
    explodeVector: [1.2, 0.35, 0.35],
  },
  {
    id: 'wheels_tires',
    name: 'Roues — العجلات',
    frenchTechnicalName: 'Jantes alliage 5 doubles branches concaves et pneumatiques sculptés',
    englishTechnicalName: 'Twin-5-Spoke Concave Alloy Rims & Treaded Radial Tires',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Transmettent au sol le couple combiné (thermique + électrique) ainsi que le couple de freinage (hydraulique + régénératif) tout en assurant le guidage directionnel.',
    operatingPrinciple:
      'Jante ajourée favorisant le refroidissement des disques de frein ventilés, chaussée d’un pneumatique radial à bande de roulement sculptée.',
    connectedComponents: ['Différentiel & Pont', 'Disques de Frein Ventilés', 'Triangles & Bras de Suspension', 'Système de Direction (Volant, Colonne, Crémaillère & Biellettes)'],
    practicalExamples:
      'Lors du freinage, l’énergie cinétique de rotation des roues est partiellement récupérée par le moteur-générateur électrique avant d’être dissipée par les disques.',
    technicalSpecs: [
      'Rayon géométrique modèle : 0.33 m',
      'Architecture jante : 5 doubles branches usinées + moyeu central anodisé',
    ],
    cameraPos: [2.2, 0.9, 2.6],
    cameraTarget: [1.35, 0.35, 0.82],
    explodeVector: [0, 0, 1.1],
  },
  {
    id: 'side_mirrors',
    name: 'Rétroviseurs Extérieurs Profilés',
    frenchTechnicalName: 'Rétroviseurs aérodynamiques sur pied profilé avec répétiteur LED',
    englishTechnicalName: 'Aerodynamic Wing Mirrors with LED Turn Indicators',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Offrent une rétrovision latérale dégagée tout en limitant les tourbillons aérodynamiques et intègrent des répétiteurs lumineux latéraux.',
    operatingPrinciple:
      'Coque bicolore montée sur une embase fine déportée sur le panneau de portière afin de laisser passer un flux d’air propre le long des vitres.',
    connectedComponents: ['Portières Latérales & Habitacle'],
    practicalExamples:
      'Leur profil en aile minimise le bruit aérodynamique perceptible lorsque le véhicule roule en mode 100 % Électrique.',
    technicalSpecs: [
      'Conception : Coque aérodynamique à miroir réfléchissant et répétiteur LED intégré',
    ],
    cameraPos: [1.6, 1.35, 2.3],
    cameraTarget: [0.65, 0.98, 0.92],
    explodeVector: [0, 0.4, 1.25],
  },
  {
    id: 'trunk',
    name: 'Coffre Arrière & Becquet Aérodynamique',
    frenchTechnicalName: 'Hayon arrière profilé avec lèvre aérodynamique intégrée',
    englishTechnicalName: 'Sculpted Rear Decklid with Integrated Aero Spoiler',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Ferme le compartiment arrière dans le prolongement du pavillon Fastback et stabilise l’appui aérodynamique sur l’essieu arrière.',
    operatingPrinciple:
      'Panneau galbé terminé par un becquet discret optimisant le décollement des filets d’air à l’arrière du véhicule.',
    connectedComponents: ['Châssis Monocoque', 'Pare-chocs & Carrosserie Aérodynamique', 'Phares Avant LED & Bandeau Lumineux Arrière'],
    practicalExamples:
      'En mode Vue Éclatée, le coffre s’élève pour dégager une vue directe sur le pont différentiel arrière, le réservoir et la suspension arrière.',
    technicalSpecs: [
      'Profil : Continuité Fastback avec becquet stabilisateur de sillage',
    ],
    cameraPos: [-3.2, 1.8, 2.4],
    cameraTarget: [-1.5, 0.85, 0],
    explodeVector: [-0.8, 1.2, 0],
  },
  {
    id: 'chassis',
    name: 'Châssis Monocoque',
    frenchTechnicalName: 'Plateforme structurelle hybride accueillant thermique, électrique et batterie',
    englishTechnicalName: 'Hybrid-Ready Unibody Structural Chassis Platform',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie Aérodynamique & Habitacle',
    mainFunction:
      'Constitue l’ossature rigide supportant le moteur thermique à l’avant, la batterie hybride au centre, la transmission longitudinale et les quatre suspensions indépendantes.',
    operatingPrinciple:
      'Structure composée de longerons longitudinaux, traverses de protection pour le pack batterie central et berceaux en alliage léger à l’avant et à l’arrière.',
    connectedComponents: ['Bloc Moteur (4 Cylindres)', 'Batterie Hybride Rechargeable', 'Triangles & Bras de Suspension', 'Différentiel & Pont'],
    practicalExamples:
      'L’intégration de la batterie hybride entre les longerons centraux abaisse le centre de gravité et rigidifie la plateforme en torsion.',
    technicalSpecs: [
      'Empattement géométrique modèle : 2.70 m | Voie : 1.56 m',
      'Architecture : Plateforme dédiée Concept Hybride (Essence + Électrique)',
    ],
    cameraPos: [2.8, 2.0, 3.2],
    cameraTarget: [0, 0.4, 0],
    explodeVector: [0, -0.55, 0],
  },

  // ======================== 2. ENGINE ASSEMBLY (THERMIQUE ESSENCE) ========================
  {
    id: 'engine_block',
    name: 'Moteur thermique — المحرك الحراري',
    frenchTechnicalName: 'Moteur thermique à combustion interne (Essence) 4 cylindres en ligne DOHC',
    englishTechnicalName: 'Inline-4 DOHC Gasoline Internal Combustion Engine Block',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique Essence (4 Cylindres)',
    mainFunction:
      'Constitue la source de puissance thermique à essence du système hybride, fonctionnant selon le cycle thermodynamique à 4 temps en synergie avec le moteur électrique.',
    operatingPrinciple:
      'Abritte les 4 cylindres où coulissent les pistons, les galeries de refroidissement et les paliers du vilebrequin. Dans cette architecture hybride, il peut entraîner le véhicule seul, s’associer au moteur électrique, ou se couper lors du roulage 100 % électrique.',
    connectedComponents: ['Pistons', 'Vilebrequin', 'Unité de Gestion Énergétique (PCU)', 'Radiateur de Refroidissement', 'Système d’Échappement & Catalyseur'],
    practicalExamples:
      'En mode Hybride Combiné ou lorsque le régime demandé augmente en mode Auto, le moteur thermique fonctionne selon l’ordre d’allumage 1-3-4-2 et génère un flux d’énergie thermique ambré vers la transmission.',
    technicalSpecs: [
      'Type : Moteur thermique à essence 4 cylindres en ligne, 16 soupapes DOHC',
      'Ordre d’allumage : 1 - 3 - 4 - 2 (cycle 4 temps sur 720°)',
      'Rôle hybride : Propulsion thermique principale & synergie bimode',
    ],
    cameraPos: [2.2, 1.35, 1.65],
    cameraTarget: [1.25, 0.58, 0],
    explodeVector: [0.45, 0.35, 0],
  },
  {
    id: 'pistons',
    name: 'Pistons',
    frenchTechnicalName: 'Pistons en alliage léger à segments de compression et racleur',
    englishTechnicalName: 'Aluminum Alloy Pistons with Compression Rings',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique Essence (4 Cylindres)',
    mainFunction:
      'Compriment le mélange air-essence dans la chambre de combustion et transmettent la poussée des gaz brûlés aux bielles lors du temps moteur.',
    operatingPrinciple:
      'Effectuent un mouvement rectiligne alternatif entre le Point Mort Haut (PMH) et le Point Mort Bas (PMB) suivant la loi cinématique exacte y(θ) = r·cos(θ) + √(l² - r²·sin²(θ)).',
    connectedComponents: ['Bielles', 'Bloc Moteur (4 Cylindres)', 'Soupapes d’Admission & Échappement'],
    practicalExamples:
      'Lorsque le véhicule passe en mode 100 % Électrique (EV), l’injection et l’allumage sont coupés : les pistons s’arrêtent tandis que le moteur électrique assure seul la traction.',
    technicalSpecs: [
      'Cinématique : Mouvement alternatif PMH ↔ PMB synchronisé',
      'Équipement : 3 segments d’étanchéité + axe de piston flottant',
    ],
    cameraPos: [1.95, 1.15, 1.25],
    cameraTarget: [1.25, 0.65, 0],
    explodeVector: [0.45, 0.95, 0],
  },
  {
    id: 'connecting_rods',
    name: 'Bielles',
    frenchTechnicalName: 'Bielles en acier forgé à profil en H',
    englishTechnicalName: 'Forged Steel H-Beam Connecting Rods',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique Essence (4 Cylindres)',
    mainFunction:
      'Relient chaque piston au vilebrequin pour transformer le mouvement rectiligne alternatif du piston en mouvement de rotation continu.',
    operatingPrinciple:
      'Le pied de bielle s’articule sur l’axe du piston tandis que la tête de bielle tourillonne sur le maneton excentré du vilebrequin selon la loi φ(θ) = -arcsin((r/l)·sin(θ)).',
    connectedComponents: ['Pistons', 'Vilebrequin'],
    practicalExamples:
      'Observez dans le Labo Moteur l’inclinaison angulaire alternée des bielles à chaque demi-tour du vilebrequin.',
    technicalSpecs: [
      'Géométrie cinématique : Rapport rayon manivelle / bielle r/l = 0.31',
      'Profil : Section en H à haute résistance mécanique',
    ],
    cameraPos: [1.85, 0.95, 1.25],
    cameraTarget: [1.25, 0.52, 0],
    explodeVector: [0.45, 0.55, 0.45],
  },
  {
    id: 'crankshaft',
    name: 'Vilebrequin',
    frenchTechnicalName: 'Vilebrequin forgé à 5 paliers et contrepoids d’équilibrage',
    englishTechnicalName: '5-Bearing Crankshaft with Balancing Counterweights',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique Essence (4 Cylindres)',
    mainFunction:
      'Collecte l’énergie mécanique des 4 ensembles piston-bielle pour fournir le couple rotatif du moteur thermique vers le volant moteur et la distribution.',
    operatingPrinciple:
      'Arbre à manivelles calées à 180° (0° - 180° - 180° - 0°) dont les masses d’équilibrage compensent les forces d’inertie.',
    connectedComponents: ['Bielles', 'Volant Moteur (Flywheel)', 'Courroie / Chaîne de Distribution', 'Bloc Moteur (4 Cylindres)'],
    practicalExamples:
      'Le vilebrequin accomplit deux rotations complètes (720°) pour réaliser un cycle à 4 temps complet sur les 4 cylindres.',
    technicalSpecs: [
      'Calage manetons : 180° (architecture plane 4 cylindres en ligne)',
      'Paliers : 5 tourillons alignés sur l’axe longitudinal',
    ],
    cameraPos: [1.85, 0.78, 1.3],
    cameraTarget: [1.25, 0.38, 0],
    explodeVector: [0.45, -0.45, 0],
  },
  {
    id: 'camshaft',
    name: 'Arbres à Cames (DOHC)',
    frenchTechnicalName: 'Double arbre à cames en tête (Admission & Échappement)',
    englishTechnicalName: 'Dual Overhead Camshafts (DOHC)',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique Essence (4 Cylindres)',
    mainFunction:
      'Actionnent l’ouverture et la fermeture synchronisées des 16 soupapes d’admission et d’échappement du moteur thermique.',
    operatingPrinciple:
      'Entraînés à exactement la moitié de la vitesse du vilebrequin (rapport 1:2). Les cames poussent périodiquement les soupapes selon la phase de chaque cylindre.',
    connectedComponents: ['Soupapes d’Admission & Échappement', 'Courroie / Chaîne de Distribution'],
    practicalExamples:
      'À 2400 tr/min au vilebrequin, les deux arbres à cames tournent exactement à 1200 tr/min.',
    technicalSpecs: [
      'Rapport cinématique : ω_arbre_à_cames = 0.5 × ω_vilebrequin',
      'Configuration : 1 arbre d’admission + 1 arbre d’échappement',
    ],
    cameraPos: [1.95, 1.35, 1.15],
    cameraTarget: [1.25, 0.85, 0],
    explodeVector: [0.45, 1.35, 0],
  },
  {
    id: 'valves',
    name: 'Soupapes d’Admission & Échappement',
    frenchTechnicalName: 'Soupapes en tête à ressorts hélicoïdaux de rappel',
    englishTechnicalName: 'Intake & Exhaust Poppet Valves with Return Springs',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique Essence (4 Cylindres)',
    mainFunction:
      'Commandent l’entrée du mélange air-essence (admission) et l’évacuation des gaz brûlés (échappement) tout en assurant l’étanchéité pendant la compression et la combustion.',
    operatingPrinciple:
      'Ouvertes vers le bas par la poussée des lobes d’arbre à cames et refermées hermétiquement sur leur siège conique par des ressorts hélicoïdaux.',
    connectedComponents: ['Arbres à Cames (DOHC)', 'Pistons', 'Système d’Échappement & Catalyseur'],
    practicalExamples:
      'Au temps 1 (Admission), les soupapes d’admission s’ouvrent; au temps 4 (Échappement), les soupapes d’échappement s’ouvrent.',
    technicalSpecs: [
      'Disposition : 4 soupapes par cylindre (16 soupapes au total)',
      'Rappel : Ressorts hélicoïdaux concentriques',
    ],
    cameraPos: [1.9, 1.25, 1.1],
    cameraTarget: [1.25, 0.78, 0],
    explodeVector: [0.45, 1.15, -0.35],
  },
  {
    id: 'timing_belt',
    name: 'Courroie / Chaîne de Distribution',
    frenchTechnicalName: 'Transmission synchrone vilebrequin — arbres à cames',
    englishTechnicalName: 'Synchronous Timing Drive System',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique Essence (4 Cylindres)',
    mainFunction:
      'Garantit la synchronisation angulaire rigoureuse entre le vilebrequin et les deux arbres à cames en tête.',
    operatingPrinciple:
      'Relie le pignon menant du vilebrequin aux deux pignons menés (de diamètre double) des arbres à cames.',
    connectedComponents: ['Vilebrequin', 'Arbres à Cames (DOHC)'],
    practicalExamples:
      'Empêche toute collision mécanique entre la tête des pistons au Point Mort Haut et les soupapes ouvertes.',
    technicalSpecs: [
      'Rapport de démultiplication : 1 : 2 (2 tours vilebrequin pour 1 tour d’arbres à cames)',
    ],
    cameraPos: [2.25, 1.05, 1.05],
    cameraTarget: [1.62, 0.62, 0],
    explodeVector: [1.15, 0.35, 0],
  },

  // ======================== 3. CLUTCH SYSTEM (EMBRAYAGE) ========================
  {
    id: 'flywheel',
    name: 'Volant Moteur (Flywheel)',
    frenchTechnicalName: 'Volant d’inertie moteur en acier usiné',
    englishTechnicalName: 'Engine Inertia Flywheel',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Régularise la rotation du moteur thermique par inertie cinétique et sert de plateau de friction d’entrée pour l’embrayage.',
    operatingPrinciple:
      'Disque massif fixé en bout de vilebrequin qui stocke l’énergie cinétique lors de chaque combustion et la restitue pendant les temps résistants.',
    connectedComponents: ['Vilebrequin', 'Disque d’Embrayage', 'Plateau de Pression'],
    practicalExamples:
      'Stabilise le régime de ralenti du moteur thermique et assure une surface d’appui plane pour le disque d’embrayage.',
    technicalSpecs: [
      'Fonction : Lissage cinématique E_c = ½ · I · ω² & piste de friction primaire',
    ],
    cameraPos: [1.2, 0.85, 1.25],
    cameraTarget: [0.82, 0.38, 0],
    explodeVector: [0.15, 0, -0.55],
  },
  {
    id: 'clutch_disc',
    name: 'Disque d’Embrayage',
    frenchTechnicalName: 'Disque de friction garni à moyeu amortisseur cannelé',
    englishTechnicalName: 'Splined Friction Clutch Disc with Torsion Damper Springs',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Accouple ou désaccouple progressivement le moteur thermique de l’arbre primaire de la boîte de vitesses.',
    operatingPrinciple:
      'Serré entre le volant moteur et le plateau de pression lorsque la pédale est relâchée. Ses ressorts hélicoïdaux tangentiels filtrent les vibrations de torsion.',
    connectedComponents: ['Volant Moteur (Flywheel)', 'Plateau de Pression', 'Arbres Primaire, Intermédiaire & Secondaire'],
    practicalExamples:
      'En mode 100 % Électrique ou lors d’un changement de rapport, le débrayage sépare le moteur thermique de la transmission.',
    technicalSpecs: [
      'Accouplement : Friction sèche bilatérale sur moyeu cannelé',
      'Zone de patinage simulée : 20 % à 75 % de course de pédale',
    ],
    cameraPos: [1.1, 0.85, 1.25],
    cameraTarget: [0.74, 0.38, 0],
    explodeVector: [0, 0.45, -0.65],
  },
  {
    id: 'pressure_plate',
    name: 'Plateau de Pression',
    frenchTechnicalName: 'Mécanisme de plateau presseur d’embrayage',
    englishTechnicalName: 'Clutch Pressure Plate Assembly',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Plaque fermement le disque d’embrayage contre le volant moteur et recule axialement lors du débrayage.',
    operatingPrinciple:
      'Solidaire en rotation du volant moteur, il translate axialement sous l’action du ressort à diaphragme lorsque la butée est sollicitée.',
    connectedComponents: ['Disque d’Embrayage', 'Ressort à Diaphragme', 'Volant Moteur (Flywheel)'],
    practicalExamples:
      'Actionnez le curseur « Pédale d’Embrayage » pour observer le recul axial du plateau de pression et la séparation du disque.',
    technicalSpecs: [
      'Déplacement axial visualisé : 0 à 12 mm',
    ],
    cameraPos: [1.05, 0.85, 1.25],
    cameraTarget: [0.68, 0.38, 0],
    explodeVector: [-0.1, 0.65, -0.65],
  },
  {
    id: 'diaphragm_spring',
    name: 'Ressort à Diaphragme',
    frenchTechnicalName: 'Ressort conique à lamelles radiales (Diaphragme)',
    englishTechnicalName: 'Conical Fingers Diaphragm Clutch Spring',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Maintient la force de serrage du plateau de pression au repos et agit comme un levier inverseur lors de la poussée de la butée.',
    operatingPrinciple:
      'Disque d’acier élastique découpé en doigts radiaux. Une poussée au centre fait basculer sa périphérie vers l’arrière, libérant le plateau de pression.',
    connectedComponents: ['Plateau de Pression', 'Butée d’Embrayage'],
    practicalExamples:
      'Remplace les anciens mécanismes à ressorts hélicoïdaux multiples en offrant un effort à la pédale plus progressif.',
    technicalSpecs: [
      'Géométrie : Couronne élastique conique à 16 doigts radiaux',
    ],
    cameraPos: [1.0, 0.85, 1.25],
    cameraTarget: [0.64, 0.38, 0],
    explodeVector: [-0.2, 0.8, -0.65],
  },
  {
    id: 'release_bearing',
    name: 'Butée d’Embrayage',
    frenchTechnicalName: 'Butée de débrayage concentrique à roulement à billes',
    englishTechnicalName: 'Concentric Clutch Release Throwout Bearing',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Transmet la poussée de débrayage de la commande fixe vers le ressort à diaphragme en rotation.',
    operatingPrinciple:
      'Roulement à contact oblique coulissant axialement sur le guide de l’arbre primaire de boîte.',
    connectedComponents: ['Ressort à Diaphragme', 'Pédale d’Embrayage', 'Boîte de Vitesses Manuelle (6 Rapports + R)'],
    practicalExamples:
      'Avance de 0 à 24 mm contre le centre du diaphragme lorsque la pédale d’embrayage est enfoncée.',
    technicalSpecs: [
      'Course axiale visualisée : 0 à 24 mm',
    ],
    cameraPos: [0.95, 0.85, 1.25],
    cameraTarget: [0.58, 0.38, 0],
    explodeVector: [-0.3, 0.95, -0.65],
  },
  {
    id: 'clutch_pedal',
    name: 'Pédale d’Embrayage',
    frenchTechnicalName: 'Pédale de commande d’embrayage au poste de conduite',
    englishTechnicalName: 'Driver Cockpit Clutch Control Pedal',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Permet de commander manuellement l’ouverture et la fermeture de l’embrayage.',
    operatingPrinciple:
      'Bras de levier articulé actionnant l’émetteur hydraulique relié à la butée d’embrayage.',
    connectedComponents: ['Butée d’Embrayage', 'Plateau de Pression', 'Disque d’Embrayage'],
    practicalExamples:
      'Le passage d’un rapport moteur thermique tournant requiert d’enfoncer la pédale à au moins 65 %.',
    technicalSpecs: [
      'Seuil de débrayage complet : ≥ 75 %',
    ],
    cameraPos: [1.0, 0.95, 1.4],
    cameraTarget: [0.65, 0.38, 0],
    explodeVector: [0.1, 0.75, 0.85],
  },

  // ======================== 4. MANUAL TRANSMISSION (BOÎTE DE VITESSES) ========================
  {
    id: 'manual_gearbox',
    name: 'Transmission — ناقل الحركة (Boîte 6 + R)',
    frenchTechnicalName: 'Boîte de vitesses mécanique synchronisée à 6 rapports et marche arrière',
    englishTechnicalName: '6-Speed Synchronized Manual Transmission Gearbox',
    category: 'transmission',
    categoryLabelFr: 'Boîte de Vitesses & Transmission',
    mainFunction:
      'Adapte le couple et la vitesse de rotation entre le groupe motopropulseur hybride et l’arbre de transmission selon le rapport sélectionné.',
    operatingPrinciple:
      'Ensemble de pignons hélicoïdaux toujours en prise munis de manchons synchroniseurs solidarisant le rapport choisi avec l’arbre secondaire.',
    connectedComponents: ['Disque d’Embrayage', 'Moteur Électrique de Traction / Générateur', 'Arbres Primaire, Intermédiaire & Secondaire', 'Arbre de Transmission Longitudinal'],
    practicalExamples:
      'En 1ère (3.77:1), la démultiplication multiplie le couple pour le démarrage; en 6ème (0.62:1), elle abaisse le régime de rotation à vitesse stabilisée.',
    technicalSpecs: [
      'Rapports : 1ère (3.77) · 2ème (2.09) · 3ème (1.32) · 4ème (0.97) · 5ème (0.76) · 6ème (0.62)',
      'Marche Arrière (R) : -3.54:1 | Point Mort (N) : 0:1',
    ],
    cameraPos: [0.75, 0.9, 1.45],
    cameraTarget: [0.2, 0.38, 0],
    explodeVector: [-0.2, 0.45, 0],
  },
  {
    id: 'gear_shafts',
    name: 'Arbres Primaire, Intermédiaire & Secondaire',
    frenchTechnicalName: 'Trains d’engrenages hélicoïdaux et baladeurs synchroniseurs',
    englishTechnicalName: 'Input, Countershaft (Layshaft) & Output Gear Shafts',
    category: 'transmission',
    categoryLabelFr: 'Boîte de Vitesses & Transmission',
    mainFunction:
      'Supportent les paires d’engrenages et les baladeurs synchroniseurs qui sélectionnent le rapport actif.',
    operatingPrinciple:
      'Le baladeur cannelé coulisse axialement pour synchroniser par friction conique puis craboter le pignon correspondant au rapport choisi.',
    connectedComponents: ['Boîte de Vitesses Manuelle (6 Rapports + R)', 'Disque d’Embrayage', 'Arbre de Transmission Longitudinal'],
    practicalExamples:
      'Changez de rapport dans le sélecteur (1 à 6, R, N) pour observer la translation axiale des manchons synchroniseurs en laiton et la modification instantanée de la vitesse de sortie.',
    technicalSpecs: [
      'Architecture : 3 arbres parallèles + 3 manchons synchroniseurs',
    ],
    cameraPos: [0.65, 0.85, 1.3],
    cameraTarget: [0.2, 0.38, 0],
    explodeVector: [-0.2, 0.85, 0.45],
  },

  // ======================== 5. VEHICLE DRIVETRAIN ========================
  {
    id: 'driveshaft',
    name: 'Arbre de Transmission Longitudinal',
    frenchTechnicalName: 'Arbre de transmission tubulaire à joints de Cardan',
    englishTechnicalName: 'Longitudinal Propeller Driveshaft with Universal Joints',
    category: 'drivetrain',
    categoryLabelFr: 'Chaîne Cinématique & Pont',
    mainFunction:
      'Transmet le couple mécanique issu de la boîte de vitesses et du moteur électrique de traction jusqu’au pont différentiel arrière.',
    operatingPrinciple:
      'Arbre tubulaire équilibré doté d’articulations de Cardan compensant les variations angulaires de la suspension.',
    connectedComponents: ['Boîte de Vitesses Manuelle (6 Rapports + R)', 'Moteur Électrique de Traction / Générateur', 'Différentiel & Pont'],
    practicalExamples:
      'Achemine le flux d’énergie vers les roues arrière (flux ambré thermique et/ou flux cyan électrique) ou en sens inverse vers le générateur lors du freinage régénératif (flux émeraude).',
    technicalSpecs: [
      'Liaison : Rapport 1:1 entre la sortie de transmission et l’entrée du différentiel',
    ],
    cameraPos: [0.2, 0.85, 1.85],
    cameraTarget: [-0.55, 0.35, 0],
    explodeVector: [-0.35, -0.35, 0],
  },
  {
    id: 'differential',
    name: 'Différentiel & Pont',
    frenchTechnicalName: 'Différentiel mécanique arrière à couple conique et satellites',
    englishTechnicalName: 'Rear Bevel-Gear Differential & Final Drive',
    category: 'drivetrain',
    categoryLabelFr: 'Chaîne Cinématique & Pont',
    mainFunction:
      'Renvoie la rotation à 90° vers les demi-arbres de roues, applique la démultiplication finale (3.94:1) et autorise une différence de vitesse entre les roues gauche et droite en virage.',
    operatingPrinciple:
      'Le pignon d’attaque entraîne la couronne portante du boîtier de satellites qui répartit le couple vers les deux planétaires reliés aux essieux.',
    connectedComponents: ['Arbre de Transmission Longitudinal', 'Roues, Jantes Alliage & Pneumatiques'],
    practicalExamples:
      'Permet à la roue extérieure de tourner plus vite que la roue intérieure lors d’un braquage sans ripage des pneumatiques.',
    technicalSpecs: [
      'Rapport de démultiplication finale : 3.94 : 1',
    ],
    cameraPos: [-1.85, 0.95, 1.65],
    cameraTarget: [-1.35, 0.35, 0],
    explodeVector: [-0.85, -0.35, 0],
  },

  // ======================== 6. BRAKING SYSTEM (FREINAGE HYDRAULIQUE & RÉGÉNÉRATIF) ========================
  {
    id: 'brake_master_cylinder',
    name: 'Pédale, Maître-Cylindre & Circuit Hydraulique',
    frenchTechnicalName: 'Commande de freinage hybride (Régénération électrique + Hydraulique Pascal)',
    englishTechnicalName: 'Hybrid Brake Pedal, Tandem Master Cylinder & Hydraulic Circuit',
    category: 'braking',
    categoryLabelFr: 'Freinage Hydraulique & Régénératif',
    mainFunction:
      'Coordonne le freinage régénératif électrique (récupération d’énergie vers la batterie hybride) et la mise sous pression hydraulique des 4 étriers de frein.',
    operatingPrinciple:
      'Dès l’appui sur la pédale, le moteur-générateur électrique oppose un couple résistant électromagnétique qui recharge la batterie hybride, complété par la pression hydraulique incompressible (loi de Pascal P = F/S) envoyée aux étriers.',
    connectedComponents: ['Étriers de Frein', 'Moteur Électrique de Traction / Générateur', 'Batterie Hybride Rechargeable'],
    practicalExamples:
      'Appuyez sur la pédale de frein en roulage pour observer simultanément la montée en pression hydraulique (0–120 bar) et l’activation du flux vert émeraude de régénération électrique.',
    technicalSpecs: [
      'Plage de pression hydraulique simulée : 0 à 120 bar',
      'Couplage hybride : Récupération d’énergie cinétique au freinage',
    ],
    cameraPos: [1.45, 1.05, 1.55],
    cameraTarget: [0.85, 0.65, 0.35],
    explodeVector: [0.25, 0.75, 0.55],
  },
  {
    id: 'brake_calipers',
    name: 'Étriers de Frein',
    frenchTechnicalName: 'Étriers fixes monoblocs à pistons opposés',
    englishTechnicalName: 'Fixed Monobloc Multi-Piston Brake Calipers',
    category: 'braking',
    categoryLabelFr: 'Freinage Hydraulique & Régénératif',
    mainFunction:
      'Transforment la pression hydraulique du circuit en effort mécanique pressant les plaquettes contre le disque de frein.',
    operatingPrinciple:
      'Les pistons internes de l’étrier se déplacent symétriquement sous la pression du fluide pour pincer le disque en rotation.',
    connectedComponents: ['Pédale, Maître-Cylindre & Circuit Hydraulique', 'Plaquettes de Frein', 'Disques de Frein Ventilés'],
    practicalExamples:
      'Grâce à l’assistance du freinage régénératif hybride, les étriers et plaquettes subissent moins d’usure lors des ralentissements modérés.',
    technicalSpecs: [
      'Architecture : Étrier fixe rigide à pistons opposés',
    ],
    cameraPos: [1.85, 0.65, 1.55],
    cameraTarget: [1.35, 0.35, 0.78],
    explodeVector: [0.25, 0.15, 0.75],
  },
  {
    id: 'brake_pads',
    name: 'Plaquettes de Frein',
    frenchTechnicalName: 'Garnitures de friction haute résistance thermique',
    englishTechnicalName: 'High-Friction Composite Brake Pads',
    category: 'braking',
    categoryLabelFr: 'Freinage Hydraulique & Régénératif',
    mainFunction:
      'Entrent en contact par friction avec les deux faces du disque pour ralentir et immobiliser la roue.',
    operatingPrinciple:
      'Se resserrent linéairement contre le disque proportionnellement à la pression exercée sur la pédale de frein.',
    connectedComponents: ['Étriers de Frein', 'Disques de Frein Ventilés'],
    practicalExamples:
      'Le jeu fonctionnel (amplifié à 2.5 mm pour la visualisation pédagogique) s’annule à 0 mm lors du freinage.',
    technicalSpecs: [
      'Jeu de repos visualisé : 2.50 mm → 0.00 mm au contact',
    ],
    cameraPos: [1.8, 0.62, 1.48],
    cameraTarget: [1.35, 0.35, 0.78],
    explodeVector: [0.15, 0.25, 0.65],
  },
  {
    id: 'brake_discs',
    name: 'Disques de Frein Ventilés',
    frenchTechnicalName: 'Disques de frein ventilés et rainurés solidaires des moyeux',
    englishTechnicalName: 'Ventilated & Slotted Brake Rotors / Discs',
    category: 'braking',
    categoryLabelFr: 'Freinage Hydraulique & Régénératif',
    mainFunction:
      'Offrent la surface de friction rotative solidaire de chaque roue et évacuent la chaleur générée lors des freinages appuyés.',
    operatingPrinciple:
      'Double piste annulaire ventilée qui rougit thermiquement lorsque la puissance de friction dissipée est élevée.',
    connectedComponents: ['Roues, Jantes Alliage & Pneumatiques', 'Plaquettes de Frein', 'Étriers de Frein'],
    practicalExamples:
      'Lors d’un freinage intense à vitesse élevée, observez l’élévation de température et le rayonnement thermique sur la piste du disque.',
    technicalSpecs: [
      'Refroidissement : Canaux radiaux internes ventilés + pistes rainurées',
    ],
    cameraPos: [1.85, 0.6, 1.55],
    cameraTarget: [1.35, 0.35, 0.76],
    explodeVector: [0, 0, 0.55],
  },

  // ======================== 7. SUSPENSION & STEERING ========================
  {
    id: 'suspension_arms',
    name: 'Triangles & Bras de Suspension',
    frenchTechnicalName: 'Triangles de suspension à double triangulation',
    englishTechnicalName: 'Double-Wishbone Suspension Control Arms',
    category: 'suspension_steering',
    categoryLabelFr: 'Suspension & Direction',
    mainFunction:
      'Relient les porte-moyeux de roues au châssis en guidant avec précision le débattement vertical de la roue.',
    operatingPrinciple:
      'Pivotent angulairement autour de leurs ancrages de berceau lorsque la roue franchit une aspérité.',
    connectedComponents: ['Châssis Monocoque', 'Ressorts Hélicoïdaux', 'Amortisseurs Hydrauliques', 'Roues, Jantes Alliage & Pneumatiques'],
    practicalExamples:
      'Maintiennent le pneu perpendiculaire à la route pendant les phases de compression et de détente.',
    technicalSpecs: [
      'Cinématique : Guidage transversal articulé sur le berceau',
    ],
    cameraPos: [1.95, 0.75, 1.65],
    cameraTarget: [1.35, 0.38, 0.55],
    explodeVector: [0, -0.25, 0.45],
  },
  {
    id: 'springs',
    name: 'Ressorts Hélicoïdaux',
    frenchTechnicalName: 'Ressorts hélicoïdaux de suspension',
    englishTechnicalName: 'Helical Coil Suspension Springs',
    category: 'suspension_steering',
    categoryLabelFr: 'Suspension & Direction',
    mainFunction:
      'Supportent la masse du véhicule hybride et absorbent élastiquement les chocs verticaux de la chaussée (F = -k·Δz).',
    operatingPrinciple:
      'Se compriment sous l’effet d’une bosse pour emmagasiner l’énergie mécanique et se détendent ensuite.',
    connectedComponents: ['Amortisseurs Hydrauliques', 'Triangles & Bras de Suspension', 'Châssis Monocoque'],
    practicalExamples:
      'Activez le test de suspension (« Ondulations » ou « Chocs Intenses ») pour observer la compression et la détente des spires.',
    technicalSpecs: [
      'Loi physique : Force de rappel élastique F = -k · Δz',
    ],
    cameraPos: [1.9, 0.85, 1.6],
    cameraTarget: [1.35, 0.52, 0.58],
    explodeVector: [0, 0.45, 0.45],
  },
  {
    id: 'shock_absorbers',
    name: 'Amortisseurs Hydrauliques',
    frenchTechnicalName: 'Amortisseurs hydrauliques télescopiques concentriques',
    englishTechnicalName: 'Telescopic Hydraulic Shock Absorbers (Dampers)',
    category: 'suspension_steering',
    categoryLabelFr: 'Suspension & Direction',
    mainFunction:
      'Dissipent l’énergie d’oscillation des ressorts pour stabiliser immédiatement la caisse et maintenir l’adhérence des pneus (F = -c·v).',
    operatingPrinciple:
      'Une tige à piston coulisse dans un cylindre d’huile hydraulique calibré qui freine les mouvements rapides de compression et de rebond.',
    connectedComponents: ['Ressorts Hélicoïdaux', 'Triangles & Bras de Suspension', 'Châssis Monocoque'],
    practicalExamples:
      'Empêchent le véhicule de rebondir de façon prolongée après le franchissement d’un obstacle.',
    technicalSpecs: [
      'Loi physique : Amortissement visqueux proportionnel à la vitesse F = -c · ż',
    ],
    cameraPos: [1.9, 0.85, 1.6],
    cameraTarget: [1.35, 0.52, 0.58],
    explodeVector: [0, 0.65, 0.45],
  },
  {
    id: 'steering_system',
    name: 'Système de Direction (Volant, Colonne, Crémaillère & Biellettes)',
    frenchTechnicalName: 'Direction à pignon-crémaillère et géométrie d’Ackermann',
    englishTechnicalName: 'Steering Wheel, Column, Rack-and-Pinion & Tie Rods',
    category: 'suspension_steering',
    categoryLabelFr: 'Suspension & Direction',
    mainFunction:
      'Convertit la rotation du volant en braquage coordonné des roues avant directrices selon l’épure géométrique d’Ackermann.',
    operatingPrinciple:
      'La colonne de direction fait tourner un pignon engrené sur une crémaillère transversale qui déplace les biellettes reliées aux pivots de roues avant.',
    connectedComponents: ['Roues, Jantes Alliage & Pneumatiques', 'Triangles & Bras de Suspension', 'Châssis Monocoque'],
    practicalExamples:
      'Déplacez le curseur « Direction (Volant) » entre -35° et +35° pour voir tourner simultanément le volant, la crémaillère et les roues avant.',
    technicalSpecs: [
      'Angle de braquage des roues : -35° (Droite) à +35° (Gauche)',
      'Géométrie : Épure trapézoïdale d’Ackermann (δ_intérieur > δ_extérieur)',
    ],
    cameraPos: [1.75, 1.15, 1.65],
    cameraTarget: [1.1, 0.55, 0],
    explodeVector: [0.3, 0.4, 0.35],
  },

  // ======================== 8. COOLING, ELECTRICAL, FUEL & EXHAUST ========================
  {
    id: 'cooling_radiator',
    name: 'Radiateur de Refroidissement',
    frenchTechnicalName: 'Échangeur thermique frontal air-liquide à motoventilateur',
    englishTechnicalName: 'Front Crossflow Cooling Radiator & Fan Assembly',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Carburant & Échappement',
    mainFunction:
      'Régule la température du moteur thermique et des composants électroniques de puissance hybride.',
    operatingPrinciple:
      'Le liquide caloporteur circule dans un faisceau d’ailettes en aluminium traversé par le flux d’air frontal.',
    connectedComponents: ['Bloc Moteur (4 Cylindres)', 'Unité de Gestion Énergétique (PCU)', 'Pare-chocs & Carrosserie Aérodynamique'],
    practicalExamples:
      'Maintient le groupe motopropulseur dans sa plage thermique optimale lors des phases de fonctionnement thermique ou hybride.',
    technicalSpecs: [
      'Implantation : Face avant derrière la calandre directrice',
    ],
    cameraPos: [2.75, 1.05, 1.25],
    cameraTarget: [1.85, 0.55, 0],
    explodeVector: [1.05, 0.15, 0],
  },
  {
    id: 'battery',
    name: 'Batterie Auxiliaire & Réseau de Bord',
    frenchTechnicalName: 'Batterie auxiliaire basse tension pour l’électronique de commande et l’éclairage',
    englishTechnicalName: 'Auxiliary Low-Voltage Control & Lighting Battery',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Carburant & Échappement',
    mainFunction:
      'Alimente les calculateurs de supervision, l’éclairage Matrix LED et les équipements de bord indépendamment de la batterie hybride de traction.',
    operatingPrinciple:
      'Rechargée via le convertisseur DC/DC de l’unité de gestion énergétique hybride (PCU) dès que le système est actif.',
    connectedComponents: ['Unité de Gestion Énergétique (PCU)', 'Phares Avant LED & Bandeau Lumineux Arrière'],
    practicalExamples:
      'Garantit l’alimentation des phares, des feux stop et des calculateurs même lorsque le moteur thermique est à l’arrêt.',
    technicalSpecs: [
      'Rôle : Alimentation réseau de bord basse tension & sécurité',
    ],
    cameraPos: [2.1, 1.2, 1.5],
    cameraTarget: [1.45, 0.68, 0.48],
    explodeVector: [0.55, 0.65, 0.75],
  },
  {
    id: 'fuel_tank',
    name: 'Réservoir carburant — خزان الوقود',
    frenchTechnicalName: 'Réservoir d’essence sécurisé alimentant le moteur thermique',
    englishTechnicalName: 'Gasoline Fuel Tank Assembly',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Carburant & Échappement',
    mainFunction:
      'Stocke le carburant (essence) alimentant le moteur thermique à combustion interne lors des modes THERMIQUE et HYBRIDE.',
    operatingPrinciple:
      'Logé devant l’essieu arrière, il achemine l’essence sous pression jusqu’à la rampe d’injection du moteur thermique.',
    connectedComponents: ['Moteur thermique — المحرك الحراري', 'Châssis Monocoque'],
    practicalExamples:
      'La complémentarité entre ce réservoir carburant (flux orange) et la Batterie HV centrale (flux bleu) illustre la dualité énergétique du véhicule hybride.',
    technicalSpecs: [
      'Énergie stockée : Carburant Essence pour le moteur thermique 4 cylindres',
    ],
    cameraPos: [-1.4, 1.1, 1.8],
    cameraTarget: [-0.95, 0.35, 0.35],
    explodeVector: [-0.65, -0.5, 0.55],
  },
  {
    id: 'exhaust_system',
    name: 'Échappement — نظام العادم',
    frenchTechnicalName: 'Collecteur 4-en-1, catalyseur trois voies et double silencieux arrière',
    englishTechnicalName: '4-into-1 Exhaust Manifold, Catalytic Converter & Twin Muffler',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Carburant & Échappement',
    mainFunction:
      'Évacue, traite et insonorise les gaz brûlés issus du moteur thermique à essence.',
    operatingPrinciple:
      'Réunit les gaz d’échappement des 4 cylindres vers le catalyseur de dépollution puis vers le double silencieux arrière.',
    connectedComponents: ['Bloc Moteur (4 Cylindres)', 'Soupapes d’Admission & Échappement'],
    practicalExamples:
      'En mode 100 % Électrique (EV), le moteur thermique étant coupé, aucune émission ne transite par la ligne d’échappement.',
    technicalSpecs: [
      'Architecture : Collecteur tubulaire 4-en-1 + catalyseur + double sortie arrière',
    ],
    cameraPos: [-1.8, 0.9, 2.2],
    cameraTarget: [-0.6, 0.3, -0.25],
    explodeVector: [-0.55, -0.65, -0.35],
  },
];

export interface LearningModule {
  id: string;
  number: string;
  titleFr: string;
  subtitleEn: string;
  targetLab: 'hybrid' | 'engine' | 'transmission' | 'braking' | 'suspension' | 'garage' | 'exploded';
  targetComponentId: string;
  summaryFr: string;
  formulaTitleFr: string;
  formulaExpression: string;
  formulaExplanationFr: string;
  keyTakeawaysFr: string[];
}

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'mod_hybrid_synergy',
    number: '01',
    titleFr: 'Architecture Hybride : Synergie Essence + Électrique & Régénération',
    subtitleEn: 'Hybrid Powertrain Synergy (Gasoline ICE + Electric Motor + Battery)',
    targetLab: 'hybrid',
    targetComponentId: 'electric_motor',
    summaryFr:
      'Un véhicule hybride combine deux sources d’énergie complémentaires : un moteur thermique à essence et un moteur-générateur électrique alimenté par une batterie hybride rechargeable. L’unité de gestion énergétique (PCU) orchestre automatiquement le passage entre propulsion électrique, propulsion thermique/combinée et freinage régénératif.',
    formulaTitleFr: 'Bilan de couple hybride & Récupération régénérative',
    formulaExpression: 'C_total = α · C_thermique(ω) + β · C_électrique(ω)   |   P_récup = -C_générateur × ω_roue × η',
    formulaExplanationFr:
      'En traction hybride (α > 0, β > 0), les deux moteurs additionnent leur couple. En mode 100 % Électrique (α = 0, β = 1), seul le moteur électrique propulse la voiture. Au freinage, le moteur électrique s’inverse en générateur (C_générateur < 0) pour recharger la batterie.',
    keyTakeawaysFr: [
      'Flux Ambré (Essence) : Réservoir → Moteur Thermique 4 Cylindres → Embrayage & Boîte → Transmission.',
      'Flux Cyan (Électrique) : Batterie Hybride → Unité PCU → Moteur Électrique → Transmission aux roues.',
      'Flux Émeraude (Freinage Régénératif) : Roues → Moteur-Générateur → Unité PCU → Recharge Batterie Hybride.',
    ],
  },
  {
    id: 'mod_otto_cycle',
    number: '02',
    titleFr: 'Cycle Thermodynamique à 4 Temps & Cinématique Bielle-Manivelle',
    subtitleEn: 'Four-Stroke Otto Cycle & Crank-Slider Kinematics',
    targetLab: 'engine',
    targetComponentId: 'pistons',
    summaryFr:
      'Le moteur thermique à essence 4 cylindres réalise quatre phases distinctes sur deux tours de vilebrequin (720°) : Admission (aspiration air/essence), Compression, Combustion-Détente (temps moteur) et Échappement.',
    formulaTitleFr: 'Équation exacte de position du piston',
    formulaExpression: 'y(θ) = r · cos(θ) + √(l² - r² · sin²(θ))',
    formulaExplanationFr:
      'Où r est le rayon de manivelle du vilebrequin, l est l’entraxe de la bielle et θ est l’angle du vilebrequin. Les arbres à cames tournent à ω_cam = 0.5 · ω_crank.',
    keyTakeawaysFr: [
      'Ordre d’allumage standard 4 cylindres en ligne : 1 - 3 - 4 - 2 (une combustion tous les 180° de vilebrequin).',
      'Au temps d’Admission, seule la soupape d’admission s’ouvre; au temps d’Échappement, seule la soupape d’échappement s’ouvre.',
      'En mode 100 % Électrique (EV), le moteur thermique est coupé pour économiser le carburant.',
    ],
  },
  {
    id: 'mod_clutch_friction',
    number: '03',
    titleFr: 'Accouplement par Friction : Fonctionnement de l’Embrayage',
    subtitleEn: 'Diaphragm-Spring Friction Clutch Mechanics',
    targetLab: 'transmission',
    targetComponentId: 'clutch_disc',
    summaryFr:
      'Placé entre le moteur thermique et la boîte de vitesses, l’embrayage à diaphragme permet d’interrompre ou de rétablir progressivement la transmission du couple thermique.',
    formulaTitleFr: 'Couple transmissible par friction plane',
    formulaExpression: 'C_max = n · µ · F_diaphragme · R_moyen',
    formulaExplanationFr:
      'Où n = 2 faces de friction du disque, µ est le coefficient de frottement des garnitures, F_diaphragme est la force axiale du plateau de pression et R_moyen le rayon moyen de friction.',
    keyTakeawaysFr: [
      'Pédale relâchée (0 %) : Le diaphragme plaque le plateau de pression contre le disque → moteur thermique et arbre primaire sont couplés.',
      'Point de patinage (20 % à 75 %) : Glissement contrôlé permettant un accouplement progressif.',
      'Pédale enfoncée (≥ 75 %) : La butée pousse les doigts du diaphragme, le plateau recule → transmission thermique interrompue.',
    ],
  },
  {
    id: 'mod_manual_gearbox',
    number: '04',
    titleFr: 'Boîte de Vitesses & Démultiplication du Couple',
    subtitleEn: 'Transmission Ratios, Synchronizers & Torque Multiplication',
    targetLab: 'transmission',
    targetComponentId: 'manual_gearbox',
    summaryFr:
      'La boîte de vitesses adapte le rapport entre la vitesse de rotation d’entrée et celle des roues grâce à 6 paires de pignons hélicoïdaux et une marche arrière à pignon inverseur.',
    formulaTitleFr: 'Loi de démultiplication & vitesse aux roues',
    formulaExpression: 'ω_roue = ω_entrée / (i_boîte × i_pont)   |   C_roue = C_entrée × i_boîte × i_pont × η',
    formulaExplanationFr:
      'Avec i_pont = 3.94. En 1ère vitesse (i_boîte = 3.77), la démultiplication multiplie fortement le couple aux roues. En 6ème (i_boîte = 0.62), le rapport est surmultiplié.',
    keyTakeawaysFr: [
      'Les pignons restent toujours engrénés; les baladeurs à anneaux synchroniseurs solidarisent le pignon choisi avec l’arbre secondaire.',
      'Le changement de rapport moteur thermique tournant exige de débrayer.',
      'La Marche Arrière (R) inverse le sens de rotation de l’arbre de transmission.',
    ],
  },
  {
    id: 'mod_hydraulic_braking',
    number: '05',
    titleFr: 'Freinage Hybride : Régénération Électrique & Hydraulique de Pascal',
    subtitleEn: 'Regenerative & Hydraulic Disc Braking System',
    targetLab: 'braking',
    targetComponentId: 'brake_calipers',
    summaryFr:
      'Sur un véhicule hybride, le freinage combine deux mécanismes : la régénération électromagnétique (le moteur électrique récupère l’énergie cinétique pour recharger la batterie) et le freinage hydraulique à disques ventilés (loi de Pascal).',
    formulaTitleFr: 'Théorème de Pascal & Force de serrage d’étrier',
    formulaExpression: 'P = F_maître / S_maître   ⇒   F_plaquette = P × S_pistons_étrier',
    formulaExplanationFr:
      'La pression hydraulique transmise par le liquide incompressible actionne les pistons d’étriers qui pincent les disques ventilés.',
    keyTakeawaysFr: [
      'Dès l’appui sur la pédale de frein, le flux régénératif (vert émeraude) recharge la batterie hybride.',
      'La pression hydraulique monte jusqu’à 120 bars pour serrer les plaquettes contre les disques ventilés.',
      'Les ailettes internes du disque ventilé évacuent la chaleur résiduelle.',
    ],
  },
  {
    id: 'mod_suspension_ackermann',
    number: '06',
    titleFr: 'Suspension Oscillo-Amortie & Direction d’Ackermann',
    subtitleEn: 'Spring-Damper Suspension Dynamics & Ackermann Steering Geometry',
    targetLab: 'suspension',
    targetComponentId: 'steering_system',
    summaryFr:
      'La liaison au sol combine un système masse-ressort-amortisseur qui filtre les irrégularités verticales et une direction à crémaillère respectant l’épure géométrique d’Ackermann.',
    formulaTitleFr: 'Équation différentielle de suspension & Épure d’Ackermann',
    formulaExpression: 'm·z̈ + c·ż + k·z = F_route(t)   |   cot(δ_ext) - cot(δ_int) = Voie / Empattement',
    formulaExplanationFr:
      'En virage, la roue située à l’intérieur de la courbe décrit un rayon plus court que la roue extérieure : elle braque donc d’un angle δ_int supérieur à δ_ext.',
    keyTakeawaysFr: [
      'Le ressort hélicoïdal (raideur k) supporte la charge et absorbe le choc.',
      'L’amortisseur hydraulique (amortissement c) dissipe l’oscillation.',
      'La crémaillère convertit la rotation du volant en braquage des roues avant (±35°).',
    ],
  },
];
