# Vice Trucker RP

Vice Trucker RP est un mod solo de transport routier pour **GTA VI**, développé en TypeScript avec ViceJS. L’objectif est de faire vivre le métier de routier, du choix du fret à la recherche d’un chargement pour le trajet retour. La conduite et les manœuvres s’appuient sur la physique du jeu.

**Version 0.0.2 · Prototype jouable hors ligne**

Créez un Hauler et une semi-remorque, reculez pour les atteler et utilisez la commande native pour dételer. Le mod détecte les changements, les affiche à l’écran et les inscrit dans `ViceHook.log`.

[Tâches du prototype](docs/taches.md) · [Résultats en jeu](docs/tests-0.0.2.md) · [Étude de conception](docs/vice-trucker-rp.md) · [Persistance de carrière](docs/persistence.md)

## Où en est le projet ?

| Étape | État |
|---|---|
| Créer un tracteur et une remorque de test | Disponible avec les modèles `hauler` et `trailers` |
| Détecter l’attelage, le dételage et le réattelage | Testé en jeu, quatre attelages détectés et trois dételages sur trois confirmés visuellement |
| Identifier la remorque du contrat parmi plusieurs véhicules | À vérifier avant de valider automatiquement une livraison |
| Choisir une mission, rejoindre un quai et recevoir un paiement | Envisagé pour la première tournée jouable |
| Retrouver sa carrière après une nouvelle session | À l’étude, aucune sauvegarde de carrière dans cette version |

Le projet s’inspire de [Trucking Missions de Guadmaz](https://www.gta5-mods.com/scripts/trucking-missions) et d’Euro Truck Simulator 2. Les contrats envisagés donnent une suite aux décisions du joueur. Par exemple, prévenir un client d’un retard pourrait préserver une offre de fret pour le retour.

## Installer le prototype

La configuration testée utilise Windows, Vodka Continued 1.1.5 en mode Legacy, ViceHook 0.38.0 et ViceJS. Le jeu et ces composants doivent déjà être installés. Le dépôt fournit les sources du mod. Pour compiler, utilisez Node.js 22 ou plus récent et npm.

Depuis la racine du dépôt, jeu fermé, remplacez le chemin d’exemple par le dossier qui contient `ViceHook.dll` et `ViceJS.asi`.

```powershell
$mods = 'D:\Jeux\Vodka Continued\mods'
npm ci
npm test
if ($LASTEXITCODE -eq 0) { node tools/install.mjs deploy "$mods" }
```

Le programme installe `dist/vice-trucker-rp.js` dans `mods/js/`. Il refuse de remplacer un fichier modifié ou non reconnu. Au lancement, cherchez `[VTRP] Vice Trucker RP 0.0.2 prêt` dans `mods/ViceHook.log`.

Pour désinstaller le script avec la même variable PowerShell, lancez `node tools/install.mjs uninstall "$mods"`.

## Faire une première manœuvre

Choisissez une aire plane et dégagée. Utilisez les chiffres de la rangée supérieure du clavier.

1. À pied, appuyez sur **Ctrl+1**. Le Hauler apparaît 8 m devant vous.
2. Prenez le volant et immobilisez le camion. **Ctrl+2** crée la remorque 14 m derrière le tracteur et démarre le suivi.
3. Reculez lentement dans l’axe. Lorsque **ATTELAGE DÉTECTÉ** apparaît, avancez doucement pour vérifier que la remorque suit.
4. Arrêtez-vous et appuyez sur **la droite de la croix directionnelle** de la manette. Après **DÉTELAGE DÉTECTÉ**, avancez de quelques mètres. La remorque doit rester sur place.
5. Reculez pour la reprendre. Le suivi continue avec les mêmes véhicules.

Le premier relevé concordant sert de référence. Le mod vérifie ensuite les indicateurs du tracteur et de la remorque toutes les 250 ms. Deux relevés successifs à `1/1` ou `0/0` confirment un changement. Un état mixte conserve le dernier état confirmé. La disparition d’un véhicule interrompt le suivi.

**Limite du prototype** — Les deux indicateurs décrivent chaque véhicule séparément. Si deux ensembles routiers sont proches, ils ne suffisent pas à prouver que le Hauler tire la remorque prévue. Le suivi concerne uniquement les véhicules créés avec Ctrl+1 et Ctrl+2.

## Mesures et diagnostics

| Raccourci | Fonction |
|---|---|
| Ctrl+3 | Afficher les deux indicateurs, la distance et l’angle |
| Ctrl+6 | Oublier les véhicules sans les supprimer et reprendre après une erreur |
| Ctrl+7 | Interroger la relation entre les véhicules dans les deux sens, à titre expérimental |
| Ctrl+8 | Activer ou quitter le mode diagnostic, désactivé au démarrage |
| Ctrl+4 et Ctrl+5 | En mode diagnostic uniquement, demander respectivement l’attelage ou le dételage forcé |

Les commandes forcées exigent que le joueur conduise le Hauler, que les deux véhicules soient à l’arrêt et que la distance ne dépasse pas 16 m. Pour atteler, l’angle maximal est de 25°. Le contrôle à 1,5 s renseigne sur les indicateurs. Vérifiez aussi le mouvement réel des véhicules.

En cas d’échec de création avec ViceHook 0.38.0, fermez complètement le jeu avant de recharger une sauvegarde.

## Développer et tester

Le code suit les principes SOLID. Les règles de conduite et de détection peuvent être testées sans lancer le jeu.

| Dossier | Rôle |
|---|---|
| [Domaine](src/domain/) | Règles d’attelage et confirmation des transitions |
| [Application](src/application/) | Session, suivi périodique et interfaces du moteur et de l’affichage |
| [Adaptateurs](src/adapters/) | Appels ViceJS, raccourcis, journal et notifications |
| [Point d’entrée](src/main.ts) | Assemblage des composants |
| [Tests](tests/) | Règles métier, simulation de ViceJS et installation réversible |

`npm run typecheck` vérifie successivement le domaine, le cœur sans ViceJS et le projet complet. `npm run build` produit un fichier JavaScript autonome. `npm test` reconstruit ce fichier et exécute les tests. Pour vérifier un changement de physique en jeu, suivez le [protocole de la 0.0.2](docs/tests-0.0.2.md).
