# T-01 — Journal d’environnement

Relevés du 30 décembre 2026. Les journaux bruts sont conservés temporairement dans `%TEMP%\vtrp-t01\` sur la machine d’essai. Aucun passage n’est déclaré réussi au-delà de ce qui figure ci-dessous.

## Configuration

- Jeu : image Xbox Series `1.0.2.1`, build `1794606036` (`game_scarlett_master.exe`).
- Moteur : Vodka Continued 1.1.5, lancement par `vodka-continued.exe run … --execute --console series-x`.
- ViceHook installé : 0.38.0, SHA-256 du `mods\ViceHook.dll` `89B513C2FDAA6E4A1632A5340DB2F8309A53C61A458447E35F874F2C0EB50FFA`.
- ViceJS `mods\ViceJS.asi` : SHA-256 `86F28BD6389F5FDC41B9F8AB73F6466D5F61CD3B0592AD21B7EF844652444573`.
- VISE 1.2.2, six plugins chargés sans échec. Le choix de rendu Native ou Legacy n’a pas été revérifié pendant cette série.
- Le script a été retiré pour les trois démarrages sans prototype, puis `dist/vice-trucker-rp.js` a été déployé pour les démarrages avec prototype.

## Démarrages sans prototype

| Passage | Lancement | Rapport de chargement ViceHook | Début des ticks de scripts | Résultat |
|---|---:|---:|---:|---|
| B1 | 23:13:52 | 23:13:56.404 | 23:14:49.540 | 5 plugins chargés, 0 refusé, 0 ignoré. VISE : 6 chargés, 0 échec. ViceJobs : 1 Lua chargé, 0 refusé. |
| B2 | 23:20:23 | 23:20:28.915 | 23:21:05.420 | 5 plugins chargés, 0 refusé, 0 ignoré. VISE : 6 chargés, 0 échec. ViceJobs : 1 Lua chargé, 0 refusé. |
| B3 | 23:30:16 | 23:30:21.351 | 23:34:08.805 | 5 plugins chargés, 0 refusé, 0 ignoré. VISE : 6 chargés, 0 échec. Le sélecteur de profil a attendu `Entrée` avant le chargement du monde. |

Dans les trois passages, `ViceHook.log` ne contient ni erreur de chargement ni exception du mode. La ligne `crash report: another exception filter …` est une pose de filtre d’exception, pas un plantage. Aucun `ViceJS: vice-trucker-rp.js` n’apparaît sans le prototype, comme attendu.

## Interactions observées sans prototype

- B1 : la touche Insert a affiché le menu VISE. La touche F4 a ouvert la carte du jeu. Les commandes envoyées pendant que le menu VISE était affiché ont modifié temporairement ses réglages (thème et langue). Ils ont été remis à `theme: 0` et `language: "en"` avant B2 ; le fichier n’a plus été modifié par B2 ni B3.
- B2 : Insert a affiché le menu VISE en thème bleu, puis le menu est resté affiché jusqu’à la fermeture de la session. Les réglages sont restés inchangés.
- B3 : la touche `n` a été envoyée en monde libre, hors véhicule, sans erreur journalisée. Le klaxon en véhicule n’a pas été vérifié.
- Les trois processus ont été fermés par `CloseMainWindow`, sans erreur journalisée.

## Démarrages avec prototype

| Passage | Lancement | Rapport de chargement ViceHook | Début des ticks de scripts | Résultat |
|---|---:|---:|---:|---|
| P1 | 23:38:23 | 23:38:28.598 | 23:39:21.877 | 5 plugins chargés, 0 refusé, 0 ignoré. VISE : 6 chargés, 0 échec. `ViceJS: vice-trucker-rp.js: [VTRP] Vice Trucker RP 0.0.2 prêt.` à 23:39:21.901. Aucune erreur VTRP dans le journal. |

P1 utilise le script compilé le 30 décembre 2026, SHA-256 `414751A3C9BBFBFF25259423B4045FA56B78B528162685C98CE3C5C834E4ED88`, identique dans `dist/` et dans `mods/js/`.

Les essais interactifs de P1 (Ctrl+1 à Ctrl+8, VISE et klaxon) n’ont pas été exécutés : la session de contrôle a été arrêtée par la touche Échap physique de l’utilisateur. P1 utilisait le bundle avec F9 par défaut, avant le changement de valeur par défaut décrit ci-dessous. P2 et P3 restent à faire.

## Sous-tâche de configuration implémentée

- Fichier `vtrp.config.json` : `{ "depotKey": "F6" }` par défaut depuis la demande de l’utilisateur du 30 décembre 2026. Valeur initialement proposée lors des essais : `F9`. Autres valeurs acceptées à la compilation : `F1` à `F12`. Le build refuse un champ absent, inconnu ou une touche invalide.
- Le commentaire de `bindings.ini` mentionne `F6` pour le verrouillage du curseur (`cursor lock`). Le conflit éventuel avec cette fonctionnalité reste à éprouver en jeu.
- La touche est lue uniquement à la compilation par `tools/build.mjs` et injectée dans le bundle. Aucun accès fichier au runtime.
- `npm test` du 30 décembre 2026 après passage à F6 : 33 tests réussis, 0 échec. Les 10 tests dédiés couvrent la configuration, l’appui unique F6 et la non-régression Ctrl+1 à Ctrl+8.
- En jeu, un appui sur F6 est prévu pour écrire `[VTRP] Interaction dépôt demandée (F6), action à venir`. Cette ligne n’a pas encore été observée dans une session réelle. Le bundle F6 a été redéployé avec le SHA-256 `3F6D001CE1E7F220511F24F9DDAC36887DDF98E8CCDDD578657706E3DBD24AF2`, identique dans `dist/` et dans `mods/js/`.

## Reste à faire pour clôturer T-01

1. Terminer P2 et P3 avec le prototype.
2. En jeu, vérifier F6, les raccourcis du prototype, le klaxon et l’ouverture de VISE, sans modifier les réglages du menu. Vérifier aussi l’absence de conflit avec le verrouillage du curseur mentionné dans `bindings.ini`.
3. Évaluer ViceHook 0.38.1 sur un profil de test, ou décider formellement de rester en 0.38.0.
4. Renseigner le mode de rendu et les gabarits effectivement utilisés pour chaque essai interactif.
