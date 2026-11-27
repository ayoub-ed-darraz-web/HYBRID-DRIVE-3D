# AUTOLAB 3D — Plateforme Interactive de Simulation Mécanique & Ingénierie Automobile en 3D

**AUTOLAB 3D** est un simulateur d'ingénierie automobile éducatif en 3D temps réel construit avec **React 19**, **TypeScript**, **Three.js (PBR Studio & RoomEnvironment)** et **Tailwind CSS**.

## Fonctionnalités Principales

1. **Véhicule 3D Complet & 25 Sous-Ensembles Mécaniques Séparés** :
   - **Carrosserie & Châssis** : Capot avant, pare-chocs avant/arrière, portières latérales, vitrages feuilletés, phares Matrix LED & feux stop, roues 18" & pneumatiques radiaux, rétroviseurs, coffre arrière, châssis monocoque UHSS.
   - **Moteur Thermique 4 Cylindres DOHC 16 Soupapes** : Bloc-cylindres ajouré, pistons forgés, bielles à profil en H, vilebrequin à contrepoids, double arbre à cames en tête (DOHC), 16 soupapes à ressorts hélicoïdaux, courroie/chaîne de distribution synchrone.
   - **Système d'Embrayage (Embrayage à Diaphragme)** : Volant moteur bi-masse, disque d'embrayage garni à ressorts amortisseurs, plateau de pression, ressort à diaphragme, butée d'embrayage, pédale d'embrayage.
   - **Boîte de Vitesses Manuelle (6 Rapports + Marche Arrière + Point Mort)** : Arbre primaire, arbre intermédiaire, arbre secondaire, 7 paires d'engrenages hélicoïdaux, baladeurs synchroniseurs en laiton et sécurité mécanique interdisant le passage de vitesse sans débrayer.
   - **Chaîne Cinématique (Drivetrain)** : Arbre de transmission longitudinal à joints de Cardan, pont différentiel hypoïde (rapport final `3.94:1`), demi-arbres de roues et visualisation animée du flux énergétique (`Moteur → Volant → Embrayage → Boîte → Arbre → Différentiel → Roues`).
   - **Système de Freinage Hydraulique** : Pédale de frein, maître-cylindre tandem, circuit hydraulique haute pression (`0–120 bar`), étriers fixes 4 pistons, plaquettes de friction et disques ventilés avec échauffement thermique.
   - **Suspension & Direction d'Ackermann** : Triangles de suspension à double triangulation, ressorts hélicoïdaux, amortisseurs hydrauliques télescopiques, volant, colonne, crémaillère et biellettes de direction (`±35°`).
   - **Systèmes Auxiliaires** : Radiateur de refroidissement, batterie 12V AGM, réservoir de carburant à pompe immergée, collecteur 4-en-1, catalyseur trois voies et double échappement.

## Installation & Exécution

```bash
# 1. Installer les dépendances
npm install

# 2. Exécuter les tests unitaires du moteur cinématique et mécanique
npx --yes tsx --test src/simulation/mechanics.test.ts

# 3. Lancer le serveur de développement (port 3000)
npm run dev

# 4. Compiler pour la production
npm run build
```
