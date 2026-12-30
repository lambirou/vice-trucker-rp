# Vice Trucker RP

Laboratoire d'attelage pour ViceJS 0.38.0. Le script crée un tracteur Hauler et une remorque trailers, puis permet de tester les commandes d'attelage et de dételage en session.

Version du script 0.0.1. Node 22 ou plus récent est requis pour la compilation.

## Installation

1. Depuis la racine du dépôt, installez les dépendances avec npm ci puis lancez les tests et la compilation.

```powershell
npm ci
npm test
```

2. Déployez le bundle dans le dossier mods de ViceJS. Sa présence y est vérifiée avec les fichiers ViceJS.asi et ViceHook.dll.

```powershell
node tools/install.mjs deploy "<dossier-mods>"
```

Le déploiement copie dist/vice-trucker-rp.js dans le sous-dossier js du dossier mods. L'opération refuse d'écraser un fichier modifié ou non géré. L'écriture passe par un fichier temporaire puis un renommage.

La désinstallation retire le script installé seulement lorsque son contenu correspond au bundle suivi.

```powershell
node tools/install.mjs uninstall "<dossier-mods>"
```

## Premier essai hors ligne

Choisissez une zone plate, large et dégagée de la circulation. Un parking vide ou une grande surface libre convient à la création des deux véhicules et aux manœuvres d'alignement.

1. Chargez une partie hors ligne et mettez-vous à pied dans la zone dégagée.
2. Appuyez sur Ctrl+1 pour créer le Hauler devant le joueur.
3. Montez au volant du Hauler et arrêtez-vous complètement.
4. Appuyez sur Ctrl+2 pour créer la remorque derrière le tracteur.
5. Alignez le tracteur avec la remorque, puis utilisez Ctrl+3 pour lire distance, angle et indicateurs d'attelage.
6. Si les deux indicateurs sont à 0, demandez l'attelage avec Ctrl+4. Attendez le contrôle, puis avancez doucement. Si les deux indicateurs sont déjà à 1 après la marche arrière, vérifiez directement que la remorque suit.
7. Immobilisez l'ensemble, pressez Ctrl+5 puis attendez le contrôle. Avancez de quelques mètres. La remorque doit rester sur place. Recommencez le cycle pour vérifier le réattelage.

En cas de doute, gardez une copie des lignes [VTRP] et ViceJS du fichier mods/ViceHook.log avec les valeurs avant et après chaque commande. Un état 1/0 ou 0/1 est ambigu. Isolez le couple des autres véhicules.

## Raccourcis clavier

Utilisez les chiffres de la rangée supérieure du clavier principal, associés à Ctrl. Le script détecte Ctrl ainsi que les variantes gauche et droite fournies par l'hôte.

| Raccourci | Action |
|---|---|
| Ctrl+1 | Crée le Hauler devant le joueur lorsque le joueur est à pied |
| Ctrl+2 | Crée la remorque derrière le Hauler lorsque le joueur tient le volant et que le tracteur est arrêté |
| Ctrl+3 | Affiche les indicateurs d'attelage, la distance et l'angle entre tracteur et remorque |
| Ctrl+4 | Envoie l'attelage avec le paramètre expérimental 1.0 |
| Ctrl+5 | Envoie le détachement |
| Ctrl+6 | Remet le suivi à zéro et conserve les véhicules en place |
| Ctrl+7 | Affiche la sonde expérimentale d'attachement dans les deux sens entre tracteur et remorque |

## Contrôles intégrés

- Le joueur doit tenir le volant du Hauler de test pour créer la remorque, atteler ou dételer.
- Le tracteur et la remorque doivent être arrêtés. La vitesse absolue tolérée reste inférieure à 0,3 m/s.
- L'attelage exige une distance inférieure ou égale à 16 m et un angle inférieur ou égal à 25 degrés.
- Le script surveille le couple toutes les 250 ms et signale tout changement des indicateurs.
- Après Ctrl+4 ou Ctrl+5, un contrôle suit 1,5 s plus tard. Les indicateurs concordants demandent toujours une vérification visuelle, car les natives void employées ne prouvent ni la réussite ni l'identité du couple.
- Une erreur relevée pendant le tick met le script en pause. Ctrl+6 remet le suivi à zéro et reprend le fonctionnement.
- Ctrl+6 oublie le couple suivi sans supprimer les véhicules créés.

## État de validation

La vérification TypeScript et la compilation du bundle passent. La simulation du contrat vh sous Node couvre la création, les refus en contexte invalide, la sonde Ctrl+7 et le déploiement réversible. Les essais hors jeu ont également couvert dix cycles simulés dans QuickJS avec des fonctions natives factices.

Les tests physiques dans le jeu restent à faire. Validez en particulier l'apparition des deux modèles, le placement de la remorque, l'attelage réel, le détachement et le comportement en circulation.

## Limites

- La création repose sur les modèles fixes hauler et trailers. La remorque apparaît à 14 m derrière le tracteur et le Hauler à 8 m devant le joueur à pied.
- Le script suit uniquement le couple créé par Ctrl+1 et Ctrl+2. Il utilise les références d'entités de la session courante et purge un véhicule dès sa disparition.
- Aucune recherche de remorque existante dans la circulation n'est effectuée.
- Ctrl+7 reste une sonde expérimentale. Ses résultats complètent les indicateurs produits par Ctrl+3 sans remplacer le contrôle visuel.
- En cas de création refusée, le message invite à consulter ViceHook.log. Avec ViceHook 0.38.0, après un échec de création, évitez de recharger une sauvegarde avant la fermeture complète du jeu.
- Aucune donnée de carrière n'est persistée. Le détail de cette limite et la piste d'API de stockage figurent dans la [documentation de persistance](docs/persistence.md).

## Commandes utiles

```powershell
npm run typecheck
npm run build
npm test
```

La commande de test reconstruit le bundle avant de lancer la suite Node.

## Architecture et conventions

Les dépendances vont des adaptateurs vers l’application et de l’application vers le domaine. Le point d’entrée assemble les composants. Le bundle reste un seul fichier autonome.

| Emplacement | Responsabilité |
|---|---|
| [Domaine](src/domain/hitch.ts) | Règles pures de vitesse, distance, angle et cohérence des indicateurs. Aucun accès au moteur, au clavier ou au texte affiché. |
| [Session](src/application/session.ts) | Suivi de la paire, demandes du joueur, surveillance périodique et contrôle différé. Chaque instance possède son état. |
| [Contrats](src/application/ports.ts) | Interfaces Fleet, Coupling et Display fournies à la session. Les identifiants des véhicules restent opaques. |
| [Adaptateur véhicules](src/adapters/vehicles.ts) | Appels natifs, modèles, comparaison des deux composantes BigInt et mesures. |
| [Adaptateur de session](src/adapters/vicejs.ts) | Raccourcis, horloge, gestion des erreurs, textes et journal. |
| [Point d’entrée](src/main.ts) | Injection des implémentations et démarrage. |

Pour modifier une condition de dételage, commencer par un test dans tests/domain.test.cjs. Pour remplacer un appel natif, modifier l’adaptateur et vérifier le bundle avec le faux moteur de tests/hitch.test.cjs. La compilation contrôle le domaine seul, puis le cœur sans les déclarations ViceJS, puis le projet entier. Une future sauvegarde de carrière aura son propre contrat quand son premier cas d’usage sera défini.
