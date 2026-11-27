/**
 * Complete Bilingual (French / English) Automotive Component Encyclopedia
 * & 3D Assembly Metadata for AUTOLAB 3D.
 */

export type ComponentCategory =
  | 'exterior'
  | 'engine'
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
  exterior: 'Carrosserie & Châssis',
  engine: 'Moteur Thermique (4 Cylindres)',
  clutch: 'Système d’Embrayage',
  transmission: 'Boîte de Vitesses Manuelle',
  drivetrain: 'Chaîne Cinématique & Transmission',
  braking: 'Système de Freinage Hydraulique',
  suspension_steering: 'Suspension & Direction',
  auxiliary: 'Refroidissement, Électrique & Échappement',
};

export const VEHICLE_COMPONENTS: VehicleComponentInfo[] = [
  // ======================== 1. EXTERIOR & CHASSIS ========================
  {
    id: 'front_hood',
    name: 'Capot Avant',
    frenchTechnicalName: 'Capot moteur articulé en alliage d’aluminium',
    englishTechnicalName: 'Hinged Aluminum Front Hood / Bonnet',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Protège le compartiment moteur, canalise le flux aérodynamique frontal et permet l’accès direct aux organes mécaniques pour la maintenance.',
    operatingPrinciple:
      'Panneau embouti nervuré monté sur charnières arrière à compas et verrouillé à l’avant par une gâche de sécurité à double cran. Sa structure intègre des zones de déformation programmée pour absorber l’énergie cinétique en cas de choc piéton ou frontal.',
    connectedComponents: ['Châssis Monocoque', 'Pare-chocs Avant', 'Compartiment Moteur'],
    practicalExamples:
      'Lors d’une révision (contrôle du niveau d’huile, liquide de frein ou batterie), le capot s’ouvre à 65° pour dégager l’accès au bloc moteur et au radiateur.',
    technicalSpecs: [
      'Matériau : Alliage Aluminium 6016-T4',
      'Épaisseur tôle : 1.1 mm avec doublure acoustique',
      'Angle d’ouverture : 0° à 65°',
      'Cx aérodynamique : 0.27',
    ],
    cameraPos: [2.8, 1.9, 2.6],
    cameraTarget: [1.2, 0.85, 0],
    explodeVector: [0.6, 1.45, 0],
  },
  {
    id: 'bumpers',
    name: 'Pare-chocs Avant & Arrière',
    frenchTechnicalName: 'Boucliers absorbeurs d’énergie avant et arrière',
    englishTechnicalName: 'Front and Rear Energy-Absorbing Bumpers',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Absorbent les impacts à basse vitesse sans déformer le châssis structurel et optimisent la pénétration dans l’air (prises d’air de refroidissement et diffuseur arrière).',
    operatingPrinciple:
      'Constitués d’une traverse métallique haute limite élastique fixée aux longerons, recouverte d’une mousse polypropylène expansée (EPP) et d’une peau thermoplastique peinte.',
    connectedComponents: ['Châssis Monocoque', 'Radiateur de Refroidissement', 'Phares & Feux'],
    practicalExamples:
      'Les grilles inférieures du bouclier avant dirigent l’air frais directement vers le radiateur moteur et les disques de frein avant.',
    technicalSpecs: [
      'Matériau peau : Polypropylène EPDM',
      'Traverse d’impact : Acier Bore UHSS 1200 MPa',
      'Absorption normalisée : Choc 15 km/h sans déformation longeron',
    ],
    cameraPos: [3.6, 1.2, 2.4],
    cameraTarget: [1.8, 0.5, 0],
    explodeVector: [1.4, 0.1, 0],
  },
  {
    id: 'doors',
    name: 'Portières Latérales',
    frenchTechnicalName: 'Ouvrants latéraux avec barres de renfort anti-intrusion',
    englishTechnicalName: 'Side Doors with Side-Impact Intrusion Beams',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Assurent l’accès des occupants à l’habitacle tout en garantissant la protection latérale en cas de collision perpendiculaire.',
    operatingPrinciple:
      'Caisson métallique soudé intégrant une poutre diagonale en acier à ultra-haute résistance, un mécanisme de lève-vitre, une serrure électrique et des joints d’étanchéité acoustique.',
    connectedComponents: ['Châssis Monocoque', 'Vitrages & Pare-brise', 'Rétroviseurs Extérieurs'],
    practicalExamples:
      'La barre anti-intrusion interne répartit l’effort d’un choc latéral sur les montants A et B du châssis.',
    technicalSpecs: [
      'Renfort interne : Poutre tubulaire USIBOR 1500 MPa',
      'Masse unitaire équipée : 34 kg',
      'Jointure : Double barrière EPDM acoustique',
    ],
    cameraPos: [0.4, 1.6, 3.6],
    cameraTarget: [0, 0.8, 0.8],
    explodeVector: [0, 0.25, 1.4],
  },
  {
    id: 'windows',
    name: 'Vitrages & Pare-brise',
    frenchTechnicalName: 'Pare-brise feuilleté acoustique et vitrages trempés',
    englishTechnicalName: 'Laminated Acoustic Windshield & Tempered Windows',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Offrent une visibilité panoramique sans distorsion optique, participent à la rigidité torsionnelle de la caisse et isolent l’habitacle.',
    operatingPrinciple:
      'Le pare-brise assemble deux feuilles de verre flotté collées par un film PVB (butyral de polyvinyle) qui retient les éclats en cas de bris. Les vitres latérales sont en verre trempé thermiquement.',
    connectedComponents: ['Châssis Monocoque', 'Portières Latérales'],
    practicalExamples:
      'Collé structurellement à la baie de carrosserie, le pare-brise contribue jusqu’à 25 % à la rigidité en torsion du pavillon.',
    technicalSpecs: [
      'Pare-brise : Verre feuilleté 4.96 mm + film PVB acoustique',
      'Vitres latérales : Verre trempé sécurit 3.85 mm',
      'Transmission lumineuse : > 75 %',
    ],
    cameraPos: [1.8, 2.2, 2.8],
    cameraTarget: [0.2, 1.15, 0],
    explodeVector: [0, 1.35, 0],
  },
  {
    id: 'lights',
    name: 'Phares Avant & Feux Arrière',
    frenchTechnicalName: 'Projecteurs directionnels Matrix LED et feux de signalisation',
    englishTechnicalName: 'Matrix LED Headlights & Rear Taillight Assemblies',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Éclairent la chaussée à longue portée sans éblouir et signalent la présence, le freinage et les changements de direction du véhicule.',
    operatingPrinciple:
      'Lentilles de projection optiques alimentées par des matrices de diodes électroluminescentes (LED) haute luminance refroidies par dissipateur thermique en aluminium.',
    connectedComponents: ['Batterie 12V & Alternateur', 'Pare-chocs Avant & Arrière', 'Pédale de Frein (Feux Stop)'],
    practicalExamples:
      'Lorsque la pédale de frein est actionnée, le contacteur allume instantanément les feux stop arrière en moins de 2 millisecondes.',
    technicalSpecs: [
      'Flux lumineux : 3200 lumens par projecteur',
      'Température de couleur : 5800 K (Blanc lumière du jour)',
      'Consommation : 38 W par bloc optique',
    ],
    cameraPos: [3.2, 1.1, 1.8],
    cameraTarget: [1.8, 0.65, 0.55],
    explodeVector: [1.2, 0.35, 0.35],
  },
  {
    id: 'wheels_tires',
    name: 'Roues & Pneumatiques',
    frenchTechnicalName: 'Jantes en alliage léger 18 pouces et pneumatiques radiaux',
    englishTechnicalName: '18-Inch Forged Alloy Wheels & Radial Tires',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Supportent la charge verticale du véhicule, transmettent les couples moteur et freineur au sol, et assurent le guidage directionnel par adhérence.',
    operatingPrinciple:
      'Le pneumatique radial à carcasse métallique absorbe les micro-irrégularités tandis que son aire de contact (empreinte au sol) génère les forces longitudinales (traction/freinage) et latérales (virage).',
    connectedComponents: ['Moyeux & Essieux', 'Disques de Frein', 'Suspension & Triangles', 'Biellettes de Direction'],
    practicalExamples:
      'En 1ère vitesse, le couple élevé transmis aux roues motrices crée une force de propulsion maximale; lors du freinage, la friction des plaquettes ralentit la rotation de la roue.',
    technicalSpecs: [
      'Dimension : 225/45 R18 95Y',
      'Rayon dynamique sous charge : 0.33 m',
      'Pression nominale : 2.4 bar',
      'Jante : Aluminium forgé 8J x 18 ET40',
    ],
    cameraPos: [2.2, 0.9, 2.6],
    cameraTarget: [1.35, 0.35, 0.82],
    explodeVector: [0, 0, 1.1],
  },
  {
    id: 'side_mirrors',
    name: 'Rétroviseurs Extérieurs',
    frenchTechnicalName: 'Rétroviseurs aérodynamiques asphériques',
    englishTechnicalName: 'Aerodynamic Aspheric Side Mirrors',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Éliminent les angles morts latéraux arrière tout en minimisant les turbulences aéroacoustiques à haute vitesse.',
    operatingPrinciple:
      'Coque profilée en soufflerie intégrant un miroir à double courbure (zone asphérique externe) et un moteur électrique de réglage deux axes.',
    connectedComponents: ['Portières Latérales', 'Batterie 12V & Alternateur'],
    practicalExamples:
      'Le profil extérieur du miroir réduit l’angle mort de 35 % lors des changements de voie sur autoroute.',
    technicalSpecs: [
      'Miroir : Verre chromé anti-éblouissement R=1200 mm',
      'Réglage : Servo-moteur 12V',
    ],
    cameraPos: [1.6, 1.35, 2.3],
    cameraTarget: [0.65, 0.98, 0.92],
    explodeVector: [0, 0.4, 1.25],
  },
  {
    id: 'trunk',
    name: 'Coffre Arrière',
    frenchTechnicalName: 'Hayon et compartiment de coffre arrière',
    englishTechnicalName: 'Rear Trunk Lid / Boot Assembly',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Ferme le volume de chargement arrière, stabilise le sillage aérodynamique (becquet intégré) et protège la structure arrière.',
    operatingPrinciple:
      'Panneau articulé assisté par vérins oléopneumatiques à gaz comprimé équilibrant le poids de l’ouvrant.',
    connectedComponents: ['Châssis Monocoque', 'Pare-chocs Avant & Arrière', 'Feux Arrière'],
    practicalExamples:
      'Le becquet intégré au bord de fuite du coffre réduit la portance aérodynamique sur l’essieu arrière à haute vitesse.',
    technicalSpecs: [
      'Volume utile : 480 Litres',
      'Assistance : 2 vérins à gaz 420 N',
    ],
    cameraPos: [-3.2, 1.8, 2.4],
    cameraTarget: [-1.5, 0.85, 0],
    explodeVector: [-0.8, 1.2, 0],
  },
  {
    id: 'chassis',
    name: 'Châssis Monocoque',
    frenchTechnicalName: 'Plateforme structurelle monocoque à haute rigidité torsionnelle',
    englishTechnicalName: 'High-Rigidity Unibody Structural Chassis Frame',
    category: 'exterior',
    categoryLabelFr: 'Carrosserie & Châssis',
    mainFunction:
      'Constitue le squelette porteur du véhicule sur lequel sont ancrés le groupe motopropulseur, les trains roulants, la direction et la cellule de survie.',
    operatingPrinciple:
      'Assemblage de longerons, traverses et berceaux en aciers à haute et ultra-haute limite élastique (UHSS). Les berceaux avant et arrière supportent les efforts dynamiques de la suspension et du moteur.',
    connectedComponents: ['Bloc Moteur', 'Suspension & Triangles', 'Boîte de Vitesses', 'Différentiel'],
    practicalExamples:
      'La rigidité torsionnelle élevée (> 32 000 Nm/degré) permet aux suspensions de travailler avec précision sans flexion parasite du châssis.',
    technicalSpecs: [
      'Rigidité torsionnelle : 34 500 Nm/°',
      'Empattement : 2700 mm',
      'Voie avant / arrière : 1560 mm',
      'Alliages : Acier UHSS + Berceau Aluminium',
    ],
    cameraPos: [2.8, 2.0, 3.2],
    cameraTarget: [0, 0.4, 0],
    explodeVector: [0, -0.55, 0],
  },

  // ======================== 2. ENGINE ASSEMBLY ========================
  {
    id: 'engine_block',
    name: 'Bloc Moteur (4 Cylindres)',
    frenchTechnicalName: 'Bloc-cylindres 4 cylindres en ligne DOHC 16 soupapes',
    englishTechnicalName: 'Inline-4 DOHC 16-Valve Cylinder Block Assembly',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique (4 Cylindres)',
    mainFunction:
      'Convertit l’énergie chimique du carburant en énergie mécanique de rotation grâce au cycle thermodynamique à 4 temps (Beau de Rochas / Otto).',
    operatingPrinciple:
      'Contient les 4 fûts cylindriques alésés où coulissent les pistons, les chemises d’eau de refroidissement, les galeries de lubrification sous pression et les paliers principaux supportant le vilebrequin.',
    connectedComponents: ['Pistons', 'Vilebrequin', 'Culasse & Arbres à Cames', 'Radiateur de Refroidissement', 'Collecteur d’Échappement'],
    practicalExamples:
      'À 3000 tr/min, le bloc moteur encaisse 100 explosions par seconde réparties selon l’ordre d’allumage 1-3-4-2.',
    technicalSpecs: [
      'Architecture : 4 cylindres en ligne, 1998 cm³',
      'Alésage x Course : 86.0 mm x 86.0 mm',
      'Ordre d’allumage : 1 - 3 - 4 - 2',
      'Rapport volumétrique : 10.5 : 1',
      'Puissance max : 245 ch à 6200 tr/min | Couple : 330 Nm',
    ],
    cameraPos: [2.2, 1.35, 1.65],
    cameraTarget: [1.25, 0.58, 0],
    explodeVector: [0.45, 0.35, 0],
  },
  {
    id: 'pistons',
    name: 'Pistons',
    frenchTechnicalName: 'Pistons forgés à segments d’étanchéité et racleur',
    englishTechnicalName: 'Forged Aluminum Pistons with Compression Rings',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique (4 Cylindres)',
    mainFunction:
      'Comprime le mélange air-carburant dans la chambre de combustion et reçoit la poussée des gaz brûlés pour la transmettre à la bielle.',
    operatingPrinciple:
      'Animé d’un mouvement rectiligne alternatif entre le Point Mort Haut (PMH) et le Point Mort Bas (PMB). Trois segments (coup de feu, étanchéité, racleur d’huile) assurent la compression hermétique et la lubrification.',
    connectedComponents: ['Bielles', 'Bloc Moteur (4 Cylindres)', 'Soupapes d’Admission & Échappement'],
    practicalExamples:
      'Lors du temps de Combustion/Détente, la pression des gaz atteint 85 bars sur la calotte du piston, générant une force descendante de plus de 4,5 tonnes.',
    technicalSpecs: [
      'Matériau : Alliage Aluminium-Silicium forgé 4032-T6',
      'Course : 86.0 mm (PMH ↔ PMB)',
      'Axe de piston : Acier cémenté Ø 22 mm flottant',
      'Vitesse linéaire moyenne à 6000 tr/min : 17.2 m/s',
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
    categoryLabelFr: 'Moteur Thermique (4 Cylindres)',
    mainFunction:
      'Assurent la liaison cinématique entre le piston et le vilebrequin en transformant le mouvement rectiligne alternatif du piston en mouvement circulaire continu.',
    operatingPrinciple:
      'Le pied de bielle oscille autour de l’axe du piston tandis que la tête de bielle tourillonne sur le maneton excentré du vilebrequin via des coussinets minces lubrifiés par film d’huile hydrodynamique.',
    connectedComponents: ['Pistons', 'Vilebrequin'],
    practicalExamples:
      'L’angle d’inclinaison de la bielle varie sinusoïdalement selon la loi cinématique bielle-manivelle : φ(θ) = -arcsin((r/l)·sin(θ)).',
    technicalSpecs: [
      'Entraxe bielle (l) : 145.0 mm',
      'Rapport R/L (manivelle/bielle) : 0.296',
      'Matériau : Acier forgé 4340 Chrome-Molybdène',
    ],
    cameraPos: [1.85, 0.95, 1.25],
    cameraTarget: [1.25, 0.52, 0],
    explodeVector: [0.45, 0.55, 0.45],
  },
  {
    id: 'crankshaft',
    name: 'Vilebrequin',
    frenchTechnicalName: 'Vilebrequin forgé à 5 paliers et contrepoids d’équilibrage',
    englishTechnicalName: '5-Bearing Forged Crankshaft with Counterweights',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique (4 Cylindres)',
    mainFunction:
      'Collecte les impulsions motrices des 4 ensembles piston-bielle pour délivrer le couple moteur rotatif continu vers le volant moteur et la distribution.',
    operatingPrinciple:
      'Arbre à manivelles dont les manetons sont décalés à 180° (configuration plane 0° - 180° - 180° - 0°). Les masses d’équilibrage compensent les forces d’inertie centrifuges et alternatives.',
    connectedComponents: ['Bielles', 'Volant Moteur (Flywheel)', 'Courroie / Chaîne de Distribution', 'Bloc Moteur (4 Cylindres)'],
    practicalExamples:
      'Le vilebrequin effectue 2 tours complets (720°) pour accomplir les 4 temps d’un cycle complet sur l’ensemble des 4 cylindres.',
    technicalSpecs: [
      'Rayon de manivelle (r) : 43.0 mm',
      'Nombre de tourillons : 5 paliers principaux',
      'Calage manetons : 0° - 180° - 180° - 0°',
      'Matériau : Acier nitruré 42CrMo4',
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
    categoryLabelFr: 'Moteur Thermique (4 Cylindres)',
    mainFunction:
      'Commandent l’ouverture et la fermeture synchronisées des soupapes d’admission et d’échappement au moment exact du cycle à 4 temps.',
    operatingPrinciple:
      'Entraînés par le vilebrequin à exactement la moitié de sa vitesse de rotation (rapport 1:2). Chaque came ovoïde pousse le poussoir de soupape lorsque son lobe pointe vers le bas.',
    connectedComponents: ['Soupapes d’Admission & Échappement', 'Courroie / Chaîne de Distribution'],
    practicalExamples:
      'Lorsque le vilebrequin tourne à 4000 tr/min, les arbres à cames tournent exactement à 2000 tr/min.',
    technicalSpecs: [
      'Rapport d’entraînement : 0.5 x régime vilebrequin',
      'Levée maximale de came : 10.2 mm',
      'Nombre de lobes : 8 par arbre (16 soupapes au total)',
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
    categoryLabelFr: 'Moteur Thermique (4 Cylindres)',
    mainFunction:
      'Régulent l’entrée des gaz frais dans les cylindres (admission) et l’évacuation des gaz brûlés vers le collecteur (échappement) tout en scellant la chambre lors de la compression et de la combustion.',
    operatingPrinciple:
      'Poussées vers le bas par les lobes des arbres à cames contre la force d’un ressort hélicoïdal qui les plaque hermétiquement sur leur siège conique dès que la came a franchi son sommet.',
    connectedComponents: ['Arbres à Cames (DOHC)', 'Pistons', 'Système d’Échappement'],
    practicalExamples:
      'Au temps 1 (Admission), la soupape d’admission s’ouvre pendant que le piston descend; au temps 4 (Échappement), la soupape d’échappement s’ouvre pendant que le piston remonte.',
    technicalSpecs: [
      'Configuration : 4 soupapes par cylindre (2 Adm / 2 Éch)',
      'Angle de siège : 45° usiné haute précision',
      'Température soupape échappement : jusqu’à 780 °C',
    ],
    cameraPos: [1.9, 1.25, 1.1],
    cameraTarget: [1.25, 0.78, 0],
    explodeVector: [0.45, 1.15, -0.35],
  },
  {
    id: 'timing_belt',
    name: 'Courroie / Chaîne de Distribution',
    frenchTechnicalName: 'Transmission synchrone de distribution vilebrequin-arbres à cames',
    englishTechnicalName: 'Synchronous Timing Chain / Belt Drive System',
    category: 'engine',
    categoryLabelFr: 'Moteur Thermique (4 Cylindres)',
    mainFunction:
      'Synchronise mécaniquement la rotation du vilebrequin avec celle des arbres à cames afin d’éviter toute collision entre les pistons et les soupapes.',
    operatingPrinciple:
      'Relie le pignon menant du vilebrequin (N dents) aux deux pignons menés des arbres à cames (2N dents) sous la tension constante d’un galet tendeur hydraulique.',
    connectedComponents: ['Vilebrequin', 'Arbres à Cames (DOHC)'],
    practicalExamples:
      'Un décalage d’une seule dent dégrade le rendement moteur; une rupture entraînerait le choc des soupapes contre la tête des pistons.',
    technicalSpecs: [
      'Rapport de pignons : 21 dents (vilebrequin) / 42 dents (AAC)',
      'Tension : Tendeur automatique hydraulique',
    ],
    cameraPos: [2.25, 1.05, 1.05],
    cameraTarget: [1.62, 0.62, 0],
    explodeVector: [1.15, 0.35, 0],
  },

  // ======================== 3. CLUTCH SYSTEM (EMBRAYAGE) ========================
  {
    id: 'flywheel',
    name: 'Volant Moteur (Flywheel)',
    frenchTechnicalName: 'Volant d’inertie bi-masse en acier usiné',
    englishTechnicalName: 'Dual-Mass Engine Flywheel',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Régularise la rotation saccadée du vilebrequin par inertie cinétique, filtre les vibrations de torsion et offre la surface de friction primaire pour le disque d’embrayage.',
    operatingPrinciple:
      'Disque massif boulonné en bout de vilebrequin. Il emmagasine de l’énergie cinétique (E = ½·I·ω²) pendant le temps moteur (combustion) et la restitue pendant les trois temps résistants.',
    connectedComponents: ['Vilebrequin', 'Disque d’Embrayage', 'Plateau de Pression'],
    practicalExamples:
      'Sans volant moteur, le moteur calerait au ralenti (800 tr/min) entre deux combustions consécutives.',
    technicalSpecs: [
      'Diamètre extérieur : 280 mm (couronne démarreur 132 dents)',
      'Moment d’inertie : 0.14 kg·m²',
      'Piste de friction : Fonte GS rectifiée',
    ],
    cameraPos: [1.2, 0.85, 1.25],
    cameraTarget: [0.82, 0.38, 0],
    explodeVector: [0.15, 0, -0.55],
  },
  {
    id: 'clutch_disc',
    name: 'Disque d’Embrayage',
    frenchTechnicalName: 'Disque de friction garni à moyeu amortisseur cannelé',
    englishTechnicalName: 'Splined Friction Clutch Disc with Torsion Springs',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Transmet progressivement le couple du volant moteur vers l’arbre primaire de la boîte de vitesses par friction sèche contrôlée.',
    operatingPrinciple:
      'Pincé entre le volant moteur et le plateau de pression lorsque la pédale est relâchée. Son moyeu central cannelé coulisse axialement sur l’arbre d’entrée de la boîte et intègre des ressorts hélicoïdaux qui absorbent les à-coups d’engagement.',
    connectedComponents: ['Volant Moteur (Flywheel)', 'Plateau de Pression', 'Arbre Primaire & Secondaire'],
    practicalExamples:
      'Au point de patinage (pédale entre 20 % et 75 %), le disque patine légèrement contre le volant moteur pour permettre un démarrage en douceur sans caler.',
    technicalSpecs: [
      'Garniture : Composite organique carbone-kevlar Ø 240 mm',
      'Coefficient de friction µ : 0.38',
      'Amortisseur de torsion : 6 ressorts hélicoïdaux',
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
      'Exerce la force axiale de serrage plaquant le disque d’embrayage contre le volant moteur, et recule lors du débrayage pour libérer le disque.',
    operatingPrinciple:
      'Solidaire en rotation du volant moteur via son couvercle, le plateau mobile translate axialement sous l’action du ressort à diaphragme.',
    connectedComponents: ['Disque d’Embrayage', 'Ressort à Diaphragme', 'Volant Moteur (Flywheel)'],
    practicalExamples:
      'Lorsque vous appuyez sur la pédale d’embrayage, le plateau de pression recule jusqu’à 12 mm dans notre visualisation pour interrompre totalement la transmission du couple.',
    technicalSpecs: [
      'Force de serrage nominale : 5800 N',
      'Course de décollement amplifiée : 0 à 12 mm',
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
      'Fournit l’effort élastique permanent de serrage du plateau de pression et agit comme un levier inverseur actionné par la butée d’embrayage.',
    operatingPrinciple:
      'Disque d’acier à ressort bombé découpé en doigts radiaux articulé sur des joncs pivots. Lorsque la butée pousse le centre des doigts vers l’avant, la périphérie extérieure bascule vers l’arrière et tire le plateau de pression.',
    connectedComponents: ['Plateau de Pression', 'Butée d’Embrayage'],
    practicalExamples:
      'Sa courbe effort-course non linéaire réduit l’effort au pied du conducteur lorsque la pédale est maintenue au plancher.',
    technicalSpecs: [
      'Nombre de doigts élastiques : 18 lamelles radiales',
      'Acier : 51CrV4 traité thermiquement',
    ],
    cameraPos: [1.0, 0.85, 1.25],
    cameraTarget: [0.64, 0.38, 0],
    explodeVector: [-0.2, 0.8, -0.65],
  },
  {
    id: 'release_bearing',
    name: 'Butée d’Embrayage',
    frenchTechnicalName: 'Butée de débrayage concentrique hydraulique à billes',
    englishTechnicalName: 'Concentric Hydraulic Clutch Release Throwout Bearing',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Permet à une commande fixe (fourchette ou récepteur hydraulique) de pousser sur le ressort à diaphragme qui tourne à la vitesse du moteur.',
    operatingPrinciple:
      'Roulement à billes à contact oblique coulissant axialement le long du guide de l’arbre primaire de boîte sous l’action de la pédale d’embrayage.',
    connectedComponents: ['Ressort à Diaphragme', 'Pédale d’Embrayage', 'Boîte de Vitesses Manuelle'],
    practicalExamples:
      'En enfonçant la pédale d’embrayage de 0 à 100 %, la butée avance de 24 mm contre les doigts du diaphragme.',
    technicalSpecs: [
      'Course axiale : 0 à 24 mm',
      'Roulement : Contact oblique étanche graissé à vie',
    ],
    cameraPos: [0.95, 0.85, 1.25],
    cameraTarget: [0.58, 0.38, 0],
    explodeVector: [-0.3, 0.95, -0.65],
  },
  {
    id: 'clutch_pedal',
    name: 'Pédale d’Embrayage',
    frenchTechnicalName: 'Pédale de commande d’embrayage à émetteur hydraulique',
    englishTechnicalName: 'Hydraulic Master Cylinder Clutch Pedal',
    category: 'clutch',
    categoryLabelFr: 'Système d’Embrayage',
    mainFunction:
      'Permet au conducteur de moduler manuellement l’accouplement entre le moteur et la boîte de vitesses pour démarrer, changer de rapport ou s’arrêter sans caler.',
    operatingPrinciple:
      'Bras de levier au poste de conduite actionnant un cylindre émetteur hydraulique qui transmet la pression au récepteur de la butée d’embrayage.',
    connectedComponents: ['Butée d’Embrayage', 'Plateau de Pression', 'Disque d’Embrayage'],
    practicalExamples:
      'Obligatoire pour engager un rapport moteur tournant : notre simulateur verrouille le passage de vitesse si la pédale n’est pas enfoncée à au moins 65 %.',
    technicalSpecs: [
      'Rapport de levier : 6.2 : 1',
      'Zone de patinage : 20 % à 75 % de course',
      'Débrayage complet : ≥ 75 % de course',
    ],
    cameraPos: [1.0, 0.95, 1.4],
    cameraTarget: [0.65, 0.38, 0],
    explodeVector: [0.1, 0.75, 0.85],
  },

  // ======================== 4. MANUAL TRANSMISSION (BOÎTE DE VITESSES) ========================
  {
    id: 'manual_gearbox',
    name: 'Boîte de Vitesses Manuelle (6 Rapports + R)',
    frenchTechnicalName: 'Boîte de vitesses mécanique synchronisée à 6 rapports et marche arrière',
    englishTechnicalName: '6-Speed Synchronized Manual Transmission Gearbox',
    category: 'transmission',
    categoryLabelFr: 'Boîte de Vitesses Manuelle',
    mainFunction:
      'Adapte le couple et la vitesse de rotation fournis par le moteur aux conditions de roulage (démarrage, côte, croisière, marche arrière) et permet la coupure permanente au Point Mort (Neutre).',
    operatingPrinciple:
      'Trains d’engrenages hélicoïdaux toujours en prise entre l’arbre intermédiaire et l’arbre secondaire. Les baladeurs à anneaux synchroniseurs solidarisent sélectivement le pignon fou du rapport choisi avec l’arbre de sortie.',
    connectedComponents: ['Disque d’Embrayage', 'Arbre Primaire & Secondaire', 'Arbre de Transmission (Driveshaft)'],
    practicalExamples:
      'En 1ère (rapport 3.77:1), le couple est multiplié par 3.77 pour arracher le véhicule à l’arrêt; en 6ème (rapport surmultiplié 0.62:1), le régime moteur baisse sur autoroute.',
    technicalSpecs: [
      '1ère : 3.77:1 | 2ème : 2.09:1 | 3ème : 1.32:1',
      '4ème : 0.97:1 | 5ème : 0.76:1 | 6ème : 0.62:1',
      'Marche Arrière (R) : -3.54:1 (inversion par pignon fou)',
      'Point Mort (N) : Aucun baladeur engagé',
    ],
    cameraPos: [0.75, 0.9, 1.45],
    cameraTarget: [0.2, 0.38, 0],
    explodeVector: [-0.2, 0.45, 0],
  },
  {
    id: 'gear_shafts',
    name: 'Arbres Primaire, Intermédiaire & Secondaire',
    frenchTechnicalName: 'Arbres de boîte à pignons hélicoïdaux et baladeurs synchroniseurs',
    englishTechnicalName: 'Input, Countershaft (Layshaft) & Output Gear Shafts',
    category: 'transmission',
    categoryLabelFr: 'Boîte de Vitesses Manuelle',
    mainFunction:
      'Portent les pignons menants et menés ainsi que les manchons synchroniseurs qui sélectionnent le rapport de démultiplication actif.',
    operatingPrinciple:
      'L’arbre primaire reçoit le mouvement du disque d’embrayage et entraîne l’arbre intermédiaire. Lorsque le conducteur déplace le sélecteur, la fourchette fait coulisser le baladeur cannelé qui égalise la vitesse par cône de friction avant de craboter le pignon.',
    connectedComponents: ['Boîte de Vitesses Manuelle (6 Rapports + R)', 'Disque d’Embrayage', 'Arbre de Transmission (Driveshaft)'],
    practicalExamples:
      'En Marche Arrière (R), un troisième pignon inverseur s’intercale entre l’arbre intermédiaire et l’arbre secondaire, inversant le sens de rotation des roues.',
    technicalSpecs: [
      'Denture : Hélicoïdale rectifiée (angle d’hélice 28°)',
      'Synchroniseurs : Triple cône en laiton/carbone sur 1ère et 2ème',
      'Lubrification : Huile synthétique 75W-90 par barbotage',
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
    englishTechnicalName: 'Tubular Propeller Driveshaft with Universal Joints',
    category: 'drivetrain',
    categoryLabelFr: 'Chaîne Cinématique & Transmission',
    mainFunction:
      'Achemine le couple rotatif depuis la sortie de la boîte de vitesses à l’avant jusqu’au pont différentiel arrière sur toute la longueur du châssis.',
    operatingPrinciple:
      'Tube équilibré dynamiquement muni de joints de Cardan (croisillons) et d’un flector élastique compensant les variations angulaires et le débattement du pont.',
    connectedComponents: ['Boîte de Vitesses Manuelle (6 Rapports + R)', 'Différentiel & Pont'],
    practicalExamples:
      'Tourne exactement à la vitesse de l’arbre secondaire de la boîte de vitesses (ex. 3090 tr/min en 4ème lorsque le moteur est à 3000 tr/min).',
    technicalSpecs: [
      'Matériau : Tube acier haute résistance / composite carbone Ø 75 mm',
      'Vitesse critique d’équilibrage : > 9500 tr/min',
    ],
    cameraPos: [0.2, 0.85, 1.85],
    cameraTarget: [-0.55, 0.35, 0],
    explodeVector: [-0.35, -0.35, 0],
  },
  {
    id: 'differential',
    name: 'Différentiel & Pont',
    frenchTechnicalName: 'Différentiel mécanique à couple conique hypoïde et satellites',
    englishTechnicalName: 'Hypoid Bevel-Gear Rear Differential & Final Drive',
    category: 'drivetrain',
    categoryLabelFr: 'Chaîne Cinématique & Transmission',
    mainFunction:
      'Renvoie le mouvement à 90° vers les demi-arbres de roues, applique la démultiplication finale (3.94:1) et permet aux roues gauche et droite de tourner à des vitesses différentes en virage.',
    operatingPrinciple:
      'Le pignon d’attaque entraîne la grande couronne qui porte le boîtier de satellites. En ligne droite, les satellites entraînent les deux planétaires à la même vitesse; en virage, ils pivotent sur leur axe pour accélérer la roue extérieure et ralentir la roue intérieure.',
    connectedComponents: ['Arbre de Transmission Longitudinal', 'Demi-Arbres / Essieux (Axles)', 'Roues & Pneumatiques'],
    practicalExamples:
      'Sans différentiel, les pneus ripperaient violemment en virage car la roue extérieure parcourt un arc de cercle plus long que la roue intérieure.',
    technicalSpecs: [
      'Rapport de pont final : 3.94 : 1 (Pignon 16 dents / Couronne 63 dents)',
      'Engrenage : Couple conique hypoïde + 4 satellites',
    ],
    cameraPos: [-1.85, 0.95, 1.65],
    cameraTarget: [-1.35, 0.35, 0],
    explodeVector: [-0.85, -0.35, 0],
  },

  // ======================== 6. BRAKING SYSTEM (FREINAGE) ========================
  {
    id: 'brake_master_cylinder',
    name: 'Pédale, Maître-Cylindre & Circuit Hydraulique',
    frenchTechnicalName: 'Maître-cylindre tandem hydraulique et servofrein à dépression',
    englishTechnicalName: 'Brake Pedal, Tandem Master Cylinder & Hydraulic Fluid Circuit',
    category: 'braking',
    categoryLabelFr: 'Système de Freinage Hydraulique',
    mainFunction:
      'Convertit et amplifie l’effort exercé par le pied du conducteur sur la pédale de frein en une haute pression hydraulique distribuée instantanément aux 4 étriers.',
    operatingPrinciple:
      'Basé sur le théorème de Pascal (P = F/S) : un liquide incompressible (DOT 4) mis sous pression dans le maître-cylindre transmet intégralement cette pression (jusqu’à 120 bars) à travers les conduites rigides vers les pistons récepteurs de plus grande section dans les étriers.',
    connectedComponents: ['Étriers de Frein', 'Plaquettes de Frein', 'Disques de Frein Ventilés'],
    practicalExamples:
      'Un effort de 250 N au pied, amplifié par le levier de pédale (4:1) et le servofrein, génère jusqu’à 120 bars de pression hydraulique dans le circuit.',
    technicalSpecs: [
      'Pression hydraulique max : 120 bar',
      'Fluide : Liquide synthétique DOT 4 (ébullition > 260 °C)',
      'Architecture : Double circuit croisé en X de sécurité',
    ],
    cameraPos: [1.45, 1.05, 1.55],
    cameraTarget: [0.85, 0.65, 0.35],
    explodeVector: [0.25, 0.75, 0.55],
  },
  {
    id: 'brake_calipers',
    name: 'Étriers de Frein',
    frenchTechnicalName: 'Étriers fixes monoblocs à 4 pistons opposés',
    englishTechnicalName: '4-Piston Monobloc Fixed Brake Calipers',
    category: 'braking',
    categoryLabelFr: 'Système de Freinage Hydraulique',
    mainFunction:
      'Logent les pistons hydrauliques et les plaquettes de frein à cheval sur le disque pour transformer la pression du fluide en force mécanique de pincement.',
    operatingPrinciple:
      'Lorsque la pression hydraulique arrive dans les chambres de l’étrier, elle pousse les pistons symétriquement vers l’intérieur, plaquant les plaquettes contre les deux faces du disque.',
    connectedComponents: ['Pédale, Maître-Cylindre & Circuit Hydraulique', 'Plaquettes de Frein', 'Disques de Frein Ventilés'],
    practicalExamples:
      'Au relâchement de la pédale, le joint carré d’étanchéité des pistons se rappelle élastiquement pour rétablir un jeu de 0.15 mm (représenté à 2.5 mm amplifié en laboratoire).',
    technicalSpecs: [
      'Construction : Aluminium forgé monobloc rouge anodisé',
      'Pistons : 4 x Ø 40 mm par étrier avant',
      'Force de serrage max : > 30 000 N',
    ],
    cameraPos: [1.85, 0.65, 1.55],
    cameraTarget: [1.35, 0.35, 0.78],
    explodeVector: [0.25, 0.15, 0.75],
  },
  {
    id: 'brake_pads',
    name: 'Plaquettes de Frein',
    frenchTechnicalName: 'Plaquettes de friction céramique-métal haute température',
    englishTechnicalName: 'High-Friction Ceramic-Metallic Brake Pads',
    category: 'braking',
    categoryLabelFr: 'Système de Freinage Hydraulique',
    mainFunction:
      'Entrent en contact direct sous haute pression avec le disque en rotation pour dissiper l’énergie cinétique du véhicule en chaleur par frottement.',
    operatingPrinciple:
      'Semelle métallique supportant un bloc de matériau composite de friction à coefficient µ stable (0.42) même à haute température.',
    connectedComponents: ['Étriers de Frein', 'Disques de Frein Ventilés'],
    practicalExamples:
      'Dans le Labo Freinage, actionnez la pédale de frein pour observer le déplacement linéaire des plaquettes venant pincer le disque et ralentir la roue.',
    technicalSpecs: [
      'Coefficient de frottement µ : 0.42 constant jusqu’à 650 °C',
      'Épaisseur garniture neuve : 12.0 mm',
    ],
    cameraPos: [1.8, 0.62, 1.48],
    cameraTarget: [1.35, 0.35, 0.78],
    explodeVector: [0.15, 0.25, 0.65],
  },
  {
    id: 'brake_discs',
    name: 'Disques de Frein Ventilés',
    frenchTechnicalName: 'Disques de frein ventilés et rainurés solidaires des moyeux',
    englishTechnicalName: 'Ventilated & Slotted Cast-Iron Brake Rotors / Discs',
    category: 'braking',
    categoryLabelFr: 'Système de Freinage Hydraulique',
    mainFunction:
      'Tournent à la vitesse exacte de la roue et offrent la piste de friction sur laquelle les plaquettes exercent le couple de freinage tout en évacuant la chaleur dans l’air ambiant.',
    operatingPrinciple:
      'Deux pistes annulaires séparées par des ailettes radiales internes qui agissent comme une pompe centrifuge pour aspirer l’air frais au centre et l’expulser à la périphérie.',
    connectedComponents: ['Roues & Pneumatiques', 'Plaquettes de Frein', 'Étriers de Frein'],
    practicalExamples:
      'Lors d’un freinage appuyé (100 % pédale), la température du disque s’élève rapidement sous l’effet de la puissance thermique dissipée.',
    technicalSpecs: [
      'Diamètre avant : Ø 345 mm x 30 mm (ventilé)',
      'Matériau : Fonte grise à haute teneur en carbone GG25HC',
    ],
    cameraPos: [1.85, 0.6, 1.55],
    cameraTarget: [1.35, 0.35, 0.76],
    explodeVector: [0, 0, 0.55],
  },

  // ======================== 7. SUSPENSION & STEERING ========================
  {
    id: 'suspension_arms',
    name: 'Triangles & Bras de Suspension',
    frenchTechnicalName: 'Triangles de suspension à double triangulation en aluminium forgé',
    englishTechnicalName: 'Double-Wishbone Forged Aluminum Suspension Control Arms',
    category: 'suspension_steering',
    categoryLabelFr: 'Suspension & Direction',
    mainFunction:
      'Guident verticalement le porte-moyeu de roue en contrôlant avec précision les angles de géométrie (carrossage, chasse, pincement) tout au long du débattement.',
    operatingPrinciple:
      'Articulés côté châssis sur des silentblocs élastomères et côté porte-moyeu sur des rotules sphériques, autorisant le mouvement vertical tout en encaissant les efforts longitudinaux et transversaux.',
    connectedComponents: ['Châssis Monocoque', 'Ressorts Hélicoïdaux', 'Amortisseurs Hydrauliques', 'Roues & Pneumatiques'],
    practicalExamples:
      'Lors du franchissement d’une bosse, les triangles pivotent vers le haut pour isoler la caisse des chocs de la route.',
    technicalSpecs: [
      'Architecture : Double triangulation à pivot découplé',
      'Débattement compression / détente : ± 85 mm',
    ],
    cameraPos: [1.95, 0.75, 1.65],
    cameraTarget: [1.35, 0.38, 0.55],
    explodeVector: [0, -0.25, 0.45],
  },
  {
    id: 'springs',
    name: 'Ressorts Hélicoïdaux',
    frenchTechnicalName: 'Ressorts hélicoïdaux de suspension à raideur progressive',
    englishTechnicalName: 'Progressive-Rate Helical Coil Suspension Springs',
    category: 'suspension_steering',
    categoryLabelFr: 'Suspension & Direction',
    mainFunction:
      'Supportent le poids statique du véhicule, maintiennent la hauteur de caisse et absorbent l’énergie potentielle des chocs verticaux de la chaussée (F = -k·Δx).',
    operatingPrinciple:
      'Fil d’acier à ressort enroulé en hélice qui se comprime sous la charge (compression) et restitue l’énergie en repoussant la roue vers le sol (détente).',
    connectedComponents: ['Amortisseurs Hydrauliques', 'Triangles & Bras de Suspension', 'Châssis Monocoque'],
    practicalExamples:
      'Un ressort seul oscillerait indéfiniment après une bosse; il travaille donc toujours en duo avec l’amortisseur.',
    technicalSpecs: [
      'Raideur k : 42 N/mm (avant) / 48 N/mm (arrière)',
      'Matériau : Acier Chrome-Silicium 54SiCr6 grenaillé',
    ],
    cameraPos: [1.9, 0.85, 1.6],
    cameraTarget: [1.35, 0.52, 0.58],
    explodeVector: [0, 0.45, 0.45],
  },
  {
    id: 'shock_absorbers',
    name: 'Amortisseurs Hydrauliques',
    frenchTechnicalName: 'Amortisseurs bitubes oléopneumatiques télescopiques',
    englishTechnicalName: 'Telescopic Hydraulic Gas-Charged Shock Absorbers (Dampers)',
    category: 'suspension_steering',
    categoryLabelFr: 'Suspension & Direction',
    mainFunction:
      'Freinent et dissipent les oscillations des ressorts hélicoïdaux pour maintenir le pneu en contact permanent avec la route (F = -c·v).',
    operatingPrinciple:
      'Un piston percé de clapets calibrés coulisse dans un cylindre rempli d’huile hydraulique. Le laminage visqueux de l’huile à travers les orifices transforme l’énergie cinétique d’oscillation en chaleur.',
    connectedComponents: ['Ressorts Hélicoïdaux', 'Triangles & Bras de Suspension', 'Châssis Monocoque'],
    practicalExamples:
      'En activant la simulation de bosses dans le Labo Suspension, observez la tige chromée de l’amortisseur coulisser à l’intérieur du corps du vérin.',
    technicalSpecs: [
      'Type : Monotube gaz haute pression (Azote 18 bar)',
      'Tarage détente / compression : Asymétrique 70/30',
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
      'Transforme la rotation du volant actionné par le conducteur en déplacement transversal des biellettes pour orienter les roues avant directrices.',
    operatingPrinciple:
      'Le volant entraîne la colonne de direction munie de joints de Cardan jusqu’au pignon hélicoïdal. Ce pignon engrène sur une barre dentée (la crémaillère) qui translate latéralement et pousse/tire les biellettes reliées aux pivots de roues selon l’épure d’Ackermann.',
    connectedComponents: ['Roues & Pneumatiques', 'Triangles & Bras de Suspension', 'Châssis Monocoque'],
    practicalExamples:
      'En tournant le volant vers la gauche, la crémaillère se déplace à droite (ou inversement selon l’implantation du boîtier) et braque la roue intérieure (gauche) d’un angle légèrement supérieur à la roue extérieure (droite).',
    technicalSpecs: [
      'Angle de braquage max des roues : ± 35°',
      'Démultiplication globale : 13.8 : 1 (2.5 tours de butée à butée)',
      'Épure : Géométrie trapézoïdale d’Ackermann',
    ],
    cameraPos: [1.75, 1.15, 1.65],
    cameraTarget: [1.1, 0.55, 0],
    explodeVector: [0.3, 0.4, 0.35],
  },

  // ======================== 8. COOLING, ELECTRICAL, FUEL & EXHAUST ========================
  {
    id: 'cooling_radiator',
    name: 'Radiateur de Refroidissement',
    frenchTechnicalName: 'Échangeur thermique eau-air en aluminium à faisceau tubulaire',
    englishTechnicalName: 'Aluminum Crossflow Engine Cooling Radiator & Fan',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Électrique & Échappement',
    mainFunction:
      'Évacue dans l’air extérieur l’excédent de chaleur produit par la combustion afin de stabiliser la température du bloc moteur autour de 90 °C.',
    operatingPrinciple:
      'Le liquide de refroidissement chaud sortant de la culasse traverse de fins tubes plats bordés d’ailettes en aluminium balayées par le flux d’air frontal et un motoventilateur électrique.',
    connectedComponents: ['Bloc Moteur (4 Cylindres)', 'Pare-chocs Avant & Arrière'],
    practicalExamples:
      'Lorsque le régime moteur s’élève à 6500 tr/min, le thermostat ouvre grand le circuit vers le radiateur pour maintenir la température sous 102 °C.',
    technicalSpecs: [
      'Surface d’échange : 14.5 m² d’ailettes',
      'Pression du circuit pressurisé : 1.4 bar',
      'Température d’ouverture thermostat : 87 °C',
    ],
    cameraPos: [2.75, 1.05, 1.25],
    cameraTarget: [1.85, 0.55, 0],
    explodeVector: [1.05, 0.15, 0],
  },
  {
    id: 'battery',
    name: 'Batterie 12V & Alternateur',
    frenchTechnicalName: 'Accumulateur électrochimique 12V AGM haute capacité',
    englishTechnicalName: '12V AGM Automotive Starter Battery',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Électrique & Échappement',
    mainFunction:
      'Fournit le courant d’appel intense requis par le démarreur pour lancer le moteur thermique, alimente l’allumage électronique et stabilise le réseau de bord 12V.',
    operatingPrinciple:
      'Stocke l’énergie sous forme électrochimique (accumulateur plomb-acide AGM) et est rechargée en continu par l’alternateur dès que le moteur tourne.',
    connectedComponents: ['Bloc Moteur (4 Cylindres)', 'Phares Avant & Feux Arrière'],
    practicalExamples:
      'Lors de l’appui sur Engine Start, la batterie délivre jusqu’à 450 Ampères au démarreur électrique engréné sur la couronne du volant moteur.',
    technicalSpecs: [
      'Tension nominale : 12.6 V (14.4 V en charge alternateur)',
      'Capacité : 70 Ah | Courant de démarrage à froid (CCA) : 760 A',
    ],
    cameraPos: [2.1, 1.2, 1.5],
    cameraTarget: [1.45, 0.68, 0.48],
    explodeVector: [0.55, 0.65, 0.75],
  },
  {
    id: 'fuel_tank',
    name: 'Réservoir de Carburant',
    frenchTechnicalName: 'Réservoir de carburant sécurisé avec pompe immergée haute pression',
    englishTechnicalName: 'Saddle Fuel Tank with Submerged Electric Fuel Pump',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Électrique & Échappement',
    mainFunction:
      'Stocke le carburant en sécurité devant l’essieu arrière et l’achemine sous pression régulée jusqu’à la rampe d’injection du moteur.',
    operatingPrinciple:
      'Cuve multicouche cloisonnée anti-déjaugeage intégrant une pompe électrique immergée qui refoule le carburant filtré à travers la conduite d’alimentation.',
    connectedComponents: ['Bloc Moteur (4 Cylindres)', 'Châssis Monocoque'],
    practicalExamples:
      'Placé devant l’essieu arrière au centre de gravité bas du châssis pour être protégé des chocs arrière et équilibrer les masses.',
    technicalSpecs: [
      'Capacité : 58 Litres (PEHD multicouche fluoré)',
      'Pression pompe basse pression : 4.5 bar (injection directe 200 bar)',
    ],
    cameraPos: [-1.4, 1.1, 1.8],
    cameraTarget: [-0.95, 0.35, 0.35],
    explodeVector: [-0.65, -0.5, 0.55],
  },
  {
    id: 'exhaust_system',
    name: 'Système d’Échappement & Catalyseur',
    frenchTechnicalName: 'Collecteur 4-en-1, catalyseur trois voies et double silencieux arrière',
    englishTechnicalName: '4-into-1 Exhaust Manifold, Catalytic Converter & Twin Muffler',
    category: 'auxiliary',
    categoryLabelFr: 'Refroidissement, Électrique & Échappement',
    mainFunction:
      'Canalise les gaz brûlés à haute température hors de la culasse, dépollue les émissions (CO, HC, NOx) dans le catalyseur et atténue les ondes acoustiques.',
    operatingPrinciple:
      'Le collecteur tubulaire réunit les flux des 4 cylindres vers un monolithe céramique recouvert de platine/rhodium (catalyseur), puis vers des chambres de réflexion acoustique (silencieux).',
    connectedComponents: ['Bloc Moteur (4 Cylindres)', 'Soupapes d’Admission & Échappement'],
    practicalExamples:
      'Le collecteur 4-2-1 accorde les impulsions de pression d’échappement selon l’ordre 1-3-4-2 pour faciliter le balayage des cylindres.',
    technicalSpecs: [
      'Matériau : Acier inoxydable austénitique AISI 304L',
      'Catalyseur : Monolithe 400 cpsi Trois Voies Euro 6d',
      'Sortie : Double échappement symétrique chromé',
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
  targetLab: 'engine' | 'transmission' | 'braking' | 'suspension' | 'garage' | 'exploded';
  targetComponentId: string;
  summaryFr: string;
  formulaTitleFr: string;
  formulaExpression: string;
  formulaExplanationFr: string;
  keyTakeawaysFr: string[];
}

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'mod_otto_cycle',
    number: '01',
    titleFr: 'Cycle Thermodynamique à 4 Temps & Cinématique Bielle-Manivelle',
    subtitleEn: 'Four-Stroke Otto Cycle & Crank-Slider Kinematics',
    targetLab: 'engine',
    targetComponentId: 'pistons',
    summaryFr:
      'Un moteur thermique 4 cylindres réalise quatre phases distinctes sur deux tours de vilebrequin (720°) : Admission (aspiration air/carburant), Compression (élévation pression/température), Combustion-Détente (seul temps moteur produisant du travail mécanique) et Échappement (refoulement des gaz brûlés).',
    formulaTitleFr: 'Équation exacte de position du piston',
    formulaExpression: 'y(θ) = r · cos(θ) + √(l² - r² · sin²(θ))',
    formulaExplanationFr:
      'Où r est le rayon de manivelle du vilebrequin (43 mm), l est l’entraxe de la bielle (145 mm) et θ est l’angle du vilebrequin. Les arbres à cames tournent à ω_cam = 0.5 · ω_crank.',
    keyTakeawaysFr: [
      'Ordre d’allumage standard 4 cylindres en ligne : 1 - 3 - 4 - 2 (une combustion tous les 180° de vilebrequin).',
      'Au temps d’Admission, seule la soupape d’admission s’ouvre; au temps d’Échappement, seule la soupape d’échappement s’ouvre.',
      'Le volant moteur stocke l’énergie cinétique du temps de combustion pour franchir les trois temps résistants.',
    ],
  },
  {
    id: 'mod_clutch_friction',
    number: '02',
    titleFr: 'Accouplement par Friction : Fonctionnement de l’Embrayage',
    subtitleEn: 'Diaphragm-Spring Friction Clutch Mechanics',
    targetLab: 'transmission',
    targetComponentId: 'clutch_disc',
    summaryFr:
      'Placé entre le moteur et la boîte de vitesses, l’embrayage à diaphragme permet d’interrompre ou de rétablir progressivement la transmission du couple. Sans embrayage, il serait impossible de s’arrêter sans caler le moteur ni de synchroniser les pignons lors d’un changement de rapport.',
    formulaTitleFr: 'Couple transmissible par friction plane',
    formulaExpression: 'C_max = n · µ · F_diaphragme · R_moyen',
    formulaExplanationFr:
      'Où n = 2 faces de friction du disque, µ ≈ 0.38 est le coefficient de frottement des garnitures, F_diaphragme est la force axiale du plateau de pression et R_moyen le rayon moyen de friction.',
    keyTakeawaysFr: [
      'Pédale relâchée (0 %) : Le diaphragme plaque le plateau de pression contre le disque → moteur et arbre primaire tournent à la même vitesse.',
      'Point de patinage (20 % à 75 %) : Glissement contrôlé permettant de mettre le véhicule en mouvement progressivement.',
      'Pédale enfoncée (≥ 75 %) : La butée pousse les doigts du diaphragme, le plateau recule → transmission du couple interrompue.',
    ],
  },
  {
    id: 'mod_manual_gearbox',
    number: '03',
    titleFr: 'Boîte de Vitesses Manuelle & Démultiplication du Couple',
    subtitleEn: 'Manual Gearbox Ratios, Synchronizers & Torque Multiplication',
    targetLab: 'transmission',
    targetComponentId: 'manual_gearbox',
    summaryFr:
      'Le moteur thermique développe son couple sur une plage de régime limitée (800 à 7000 tr/min). La boîte de vitesses adapte le rapport entre la vitesse du moteur et celle des roues grâce à 6 paires de pignons hélicoïdaux et une marche arrière à pignon inverseur.',
    formulaTitleFr: 'Loi de démultiplication & vitesse aux roues',
    formulaExpression: 'ω_roue = ω_moteur / (i_boîte × i_pont)   |   C_roue = C_moteur × i_boîte × i_pont × η',
    formulaExplanationFr:
      'Avec i_pont = 3.94. En 1ère vitesse (i_boîte = 3.77), la démultiplication totale est de 14.85 : 1 (couple maximal aux roues). En 6ème (i_boîte = 0.62), le rapport est surmultiplié pour l’autoroute.',
    keyTakeawaysFr: [
      'Les pignons restent toujours engrénés; ce sont les baladeurs à anneaux synchroniseurs qui solidarisent le pignon fou choisi avec l’arbre secondaire.',
      'Le changement de rapport exige impérativement de débrayer pour annuler le couple transitant par les crabots.',
      'La Marche Arrière (R) intercale un pignon intermédiaire supplémentaire pour inverser le sens de rotation.',
    ],
  },
  {
    id: 'mod_hydraulic_braking',
    number: '04',
    titleFr: 'Freinage Hydraulique à Disques & Loi de Pascal',
    subtitleEn: 'Hydraulic Disc Braking System & Energy Dissipation',
    targetLab: 'braking',
    targetComponentId: 'brake_calipers',
    summaryFr:
      'Le système de freinage convertit l’énergie cinétique du véhicule (E_c = ½·m·v²) en énergie thermique par frottement des plaquettes sur les disques ventilés, commandées par un circuit hydraulique incompressible haute pression.',
    formulaTitleFr: 'Théorème de Pascal & Force de serrage d’étrier',
    formulaExpression: 'P = F_maître / S_maître   ⇒   F_plaquette = P × S_pistons_étrier',
    formulaExplanationFr:
      'Comme la section des pistons d’étrier (S_pistons) est beaucoup plus grande que celle du maître-cylindre (S_maître), la force exercée par le conducteur est multipliée hydrauliquement jusqu’à plus de 30 000 N.',
    keyTakeawaysFr: [
      'À l’appui sur la pédale, la pression monte instantanément jusqu’à 120 bars dans tout le circuit hydraulique.',
      'Les pistons de l’étrier pincent les deux faces du disque ventilé, réduisant la vitesse angulaire des roues.',
      'Les ailettes internes du disque ventilé évacuent la chaleur par centrifugation de l’air.',
    ],
  },
  {
    id: 'mod_suspension_ackermann',
    number: '05',
    titleFr: 'Suspension Oscillo-Amortie & Direction d’Ackermann',
    subtitleEn: 'Spring-Damper Suspension Dynamics & Ackermann Steering Geometry',
    targetLab: 'suspension',
    targetComponentId: 'steering_system',
    summaryFr:
      'La liaison au sol combine un système masse-ressort-amortisseur qui filtre les irrégularités verticales et une direction à crémaillère respectant l’épure géométrique d’Ackermann pour virer sans ripage des pneumatiques.',
    formulaTitleFr: 'Équation différentielle de suspension & Épure d’Ackermann',
    formulaExpression: 'm·z̈ + c·ż + k·z = F_route(t)   |   cot(δ_ext) - cot(δ_int) = Voie / Empattement',
    formulaExplanationFr:
      'En virage, la roue située à l’intérieur de la courbe décrit un rayon plus court que la roue extérieure : elle doit donc braquer d’un angle δ_int supérieur à δ_ext.',
    keyTakeawaysFr: [
      'Le ressort hélicoïdal (raideur k) supporte la charge et emmagasine l’énergie du choc.',
      'L’amortisseur hydraulique (amortissement c) dissipe l’énergie pour stopper immédiatement le rebond.',
      'La crémaillère convertit la rotation de la colonne de direction en translation latérale des biellettes.',
    ],
  },
];
