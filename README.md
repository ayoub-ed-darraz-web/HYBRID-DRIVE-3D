# AUTOLAB 3D — Plateforme Interactive de Simulation Automobile Hybride (Essence + Électrique) en 3D

**AUTOLAB 3D** est un simulateur d'ingénierie automobile éducatif en 3D temps réel présentant un **Concept de Véhicule Hybride (Essence + Électrique)** construit avec **React 19**, **TypeScript**, **Three.js (PBR Studio & RoomEnvironment)** et **Tailwind CSS**.

## Fonctionnalités Principales

1. **Architecture Hybride Parallèle (Essence + Électrique) & Visualisation des Flux d'Énergie** :
   - **Double Motorisation Distincte** : Moteur thermique à combustion interne (essence) 4 cylindres DOHC couplé à un moteur-générateur électrique de traction, une unité de contrôle de puissance (PCU / onduleur) et une batterie hybride haute tension logée sous le plancher.
   - **Lignes de Flux d'Énergie 3D Bicolores** : Distinction visuelle en temps réel entre l'énergie thermique essence (Ambre `#F59E0B`), la traction électrique haute tension (Cyan `#06B6D4`) et la récupération au freinage régénératif (Émeraude `#10B981`).
   - **4 Modes de Gestion Hybride** : `Auto Intelligent` (bascule automatique EV / Hybride / Régénération), `Électrique (EV)`, `Hybride (Essence + Élec)` et `Régénération`.
2. **Véhicule 3D Grand Tourer & 28 Sous-Ensembles Mécaniques Séparés** :
   - **Carrosserie & Habitacle** : Carrosserie Grand Tourer Fastback sculptée à vernis métallisé clearcoat, habitacle intérieur détaillé, jantes alliage concaves à 5 doubles branches, phares Matrix LED commutables, barre LED arrière, mode Rayons-X et rotation 360°.
   - **Moteur Essence 4 Cylindres DOHC 16 Soupapes** : Bloc-cylindres ajouré, pistons, bielles, vilebrequin, double arbre à cames en tête, 16 soupapes et courroie de distribution synchrone.
   - **Embrayage, Boîte Manuelle 6 Rapports, Freinage & Suspension d'Ackermann** : Simulation cinématique complète et vue éclatée 3D progressive.

## Installation & Exécution

```bash
# 1. Installer les dépendances
npm install

# 2. Exécuter les tests unitaires du moteur cinématique et hybride
npx --yes tsx --test src/simulation/mechanics.test.ts

# 3. Lancer le serveur de développement (port 3000)
npm run dev

# 4. Compiler pour la production
npm run build
```
