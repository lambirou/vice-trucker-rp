---
créé: 2026-12-30
mis_à_jour: 2026-12-30
tags:
  - projet
  - modding
  - gta-vi
  - vice-trucker-rp
---
# Vice Trucker RP

**Étude de faisabilité du 30 décembre 2026**

Cette étude décrit les hypothèses initiales. Le [plan de travail](taches.md) les décompose en tâches, sous-tâches et critères de validation. Le [README](../README.md) présente la version disponible et le [compte rendu de la 0.0.2](tests-0.0.2.md) détaille les essais réalisés depuis.

## Objectif

Donner au joueur le sentiment de travailler pour des clients qui se souviennent de lui. À chaque fin de tournée, une décision doit modifier le prochain départ. Un restaurateur prévenu à temps accepte un retard et propose le retour des emballages. Un chauffeur qui disparaît conserve son salaire de base sur les livraisons effectuées mais perd ce retour.

**Recommandation** — commencer par un prototype solo hors ligne de deux trajets liés. Le mot RP désigne ici le métier incarné, avec un répartiteur et des clients simulés. Le multijoueur aurait son propre budget et ses propres conditions d’intégration.

| Décision | Choix proposé | Ce qui ferait changer d’avis |
|---|---|---|
| Commencer maintenant | Oui pour le contenu, les règles et les essais locaux | Suspendre l’intégration si le chargement des scripts reste instable |
| Support initial | TypeScript compilé en JavaScript pour ViceJS, sous réserve du test d’intégration | Passer au porteur si l’attelage est ambigu. Évaluer une extension native seulement après mesure d’un blocage précis |
| Public | Joueur solo qui aime conduire et choisir son niveau d’engagement | Si le besoin central est la coopération humaine, valider une plateforme réseau avant de bâtir l’économie |
| Diffusion | Prototype privé et indépendant du lanceur | Avant publication, vérifier les conditions applicables, les licences des données et les versions réellement testées |

## 1. Ce que Trucking Missions a réussi

La [fiche de Guadmaz](https://www.gta5-mods.com/scripts/trucking-missions) présente la version 1.5, mise à jour le 20 juillet 2015. Lors de la consultation, elle affichait environ 176 000 téléchargements et 4,01/5 sur 56 votes. Ces compteurs indiquent un intérêt historique. Ils ne permettent d’estimer ni le nombre de joueurs actifs ni le marché de ce projet.

| Observation sur GTA V | Enseignement | Application proposée |
|---|---|---|
| Bureau à acquérir, sélection de contrats, camions variés et missions débloquées | Le bureau donne un lieu et une identité au métier. Le prix d’entrée peut retarder le premier trajet | Premier service rémunéré avec véhicule prêté. Bureau personnel après les premières recommandations |
| Certains clients valorisent la prudence, d’autres la vitesse | La même route change de sens avec la marchandise | Afficher la contrainte déterminante avant acceptation. Éviter de cumuler toutes les difficultés |
| Fichiers XML, outil d’import et 22 missions ajoutées en 1.3 grâce à deux contributeurs | Les auteurs de parcours prolongent la durée de vie | Séparer les quais vérifiés des histoires. Un auteur peut réutiliser deux quais sans programmer |
| Anciennes sauvegardes à convertir, fichiers de missions à supprimer lors de certaines mises à jour | L’ordre du catalogue ne doit jamais identifier un contrat | Identifiants permanents, version de format, copie avant migration, pack absent mis de côté |
| Disparition du guidage signalée par l’auteur, conflits de commandes et difficultés de dételage rapportés en commentaires | Le joueur doit pouvoir sortir d’une impasse sans recharger tous les scripts | Rétablir le trajet, afficher l’adresse, proposer une réception assistée, annuler proprement |

Les commentaires sont des témoignages individuels. L’analyse du mod historique porte sur la présentation, le journal des versions et les retours publics. Aucune exécution de son archive. Ses anciennes dépendances .NET et Script Hook V ne constituent pas une base de compatibilité avec VI.

## 2. Ce qui existe déjà sur la machine

**Constat principal** — la copie locale de ViceJobs 0.8.0 contient un métier de transport en développement. Dans `mods/scripts/vicejobs/main.lua`, ligne 177, `DATA.trucking = false`. Les lignes 1345–1346 conditionnent la sélection du métier à ce réglage. Le journal de version 0.8.0 décrit un catalogue de véhicules et de remorques. Il faut distinguer cet outil du métier complet, désactivé dans cette copie.

| Indice local | Portée pratique |
|---|---|
| `freight.txt` contient 91 entrées de position. Son en-tête les qualifie d’approximatives | Base de repérage. Chaque quai doit encore être visité avec le gabarit visé |
| `Truck.plan`, `Truck.spawnTrailer`, `Truck.update` | Sélection de fret, apparition à proximité, remise au sol et suivi par phases sont déjà explorés |
| `Truck.hooked` vers la ligne 2493 | Hors attelage forcé par menu, la routine observe la proximité et les vitesses pendant plus de 1,5 s. Deux véhicules en déplacement parallèle peuvent satisfaire ce test |
| `Truck.pay` vers la ligne 2521 | Distance parcourue plafonnée, dommages, fraîcheur. Facturer le trajet convenu évite de récompenser les tours de pâté de maisons |
| `Truck.update` vers la ligne 2585 | L’arrêt et la proximité de la remorque avec la cible servent à valider la livraison. Une manœuvre de quai évaluée donnerait un objectif supplémentaire |

**Conséquence produit.** Même si le fret de ViceJobs devient disponible, la raison de jouer à Vice Trucker RP doit rester claire. Le joueur construit une clientèle, négocie les incidents et organise le retour. Une simple liste de marchandises, un chronomètre et des dégâts offriraient peu de différenciation.

**Environnement documenté localement.** Profil 1.0.2.1, Vodka Continued 1.1.5, ViceHook 0.38.0 avec ViceLua, VISE 1.2.2. Le coffre consigne des chargements réussis avant la dernière mise à jour du moteur, vérifiée sur disque. Refaire un lancement de référence avant tout essai. ViceMenu est retiré, F4 est occupée par VISE et F5 par le mode à pied. Prévoir une interaction au dépôt avec commande configurable, sans dépendre du menu pause, du klaxon ni de ViceMenu.

Ces constats reposent sur une lecture statique locale. Aucun lancement, changement d’option ou test physique pendant cette étude. Le commentaire de ViceJobs sur la lecture de l’attelage décrit sa propre implémentation. Il ne démontre aucune impossibilité générale sur les versions ultérieures.

**Piste technique à privilégier.** Le journal ViceHook confirme le chargement de ViceJS.asi lors d’une session antérieure. Vérifier avec un script compilé minimal que le joueur, le véhicule, les repères et la persistance sont accessibles. Isoler ces appels du cœur TypeScript pour tester les contrats hors jeu. Réévaluer Lua si une fonction indispensable manque.

### Audit ViceJS du 30 décembre 2026

**Décision proposée.** Écrire le prototype de conduite en TypeScript. Reporter le choix du système de carrière jusqu’à validation du stockage. Le journal local prouve le chargement du plugin, pas une session de transport. Le SHA-256 de ViceJS.asi correspond au manifeste installé. Les chaînes de noms ci-dessous sont présentes dans ce binaire.

**Tests hors jeu réussis** — TypeScript 5.9.3 strict ES2020 avec les types de la 0.38.0. Vérification des deux signatures de commande au niveau des types, quatre lectures simulées et comparaison des identifiants. Une seconde sonde avec les trois prédicats compile en script autonome sans modules ni DOM et passe le contrôle de syntaxe. Le mauvais nom VEHICLE::DETACH_VEHICLE_FROM_TRAILER est rejeté avec TS2339. Aucun appel de commande exécuté, aucun déploiement.

#### Exécution et interfaces

ViceHook 0.38.0, build 1.0.2.1. Compiler en ES2020 strict avec le fichier vh.d.ts de la version ciblée. Pour plusieurs modules, produire un seul script autonome sans import résiduel à la racine de mods/js. Exclure les types de navigateur et de Node du code embarqué. QuickJS exécute chaque fichier dans un contexte séparé. Les huit fonctions exposées par vh sont native, onTick, log, notify, keyDown, keyPressed, modelKey et spawnVehicle. Les promesses ont une file de traitement mais aucun setTimeout. Utiliser une machine à états pilotée par onTick et une horloge de jeu. Une exception non interceptée désactive le rappel fautif. Ne pas attendre en boucle. Les 256 Mo sont communs aux scripts.

Le SDK déclare position, vitesse, cap, santé, coordonnées de repères et destination GPS. Valider leurs effets dans le jeu. Les commandes clavier et notifications suffisent au pilote. Aucun composant DOM, Vue, accès réseau, système de fichiers ou menu riche fourni par ce pont. Une chaîne passée à une native de type Hash devient un identifiant, pas un texte à afficher. Les catalogues statiques peuvent être intégrés à la compilation. Le rechargement à chaud réinitialise le contexte. Ne pas modifier les scripts pendant un essai de chargement.

**Carrière** — conserver les gains en mémoire pour le pilote. Ne pas annoncer de sauvegarde intersession. Pour la suite, évaluer un hôte QuickJS dédié avec stockage borné et fonctions de lecture typées, ou une cible Lua pour la couche d’intégration. Un plugin compagnon seul ne crée pas de canal de communication avec ViceJS. Exiger un essai écriture, fermeture complète, redémarrage, relecture et absence de double paiement. Les identifiants des entités ne sont valables que dans la session courante.

#### Attelage et dételage

Les niveaux proviennent de la base de l’éditeur du SDK. Ils ne constituent pas nos propres validations physiques.

| Nom exact dans ViceJS | Signature abrégée | Confiance déclarée et portée |
|---|---|---|
| VEHICLE::ATTACH_VEHICLE_TO_TRAILER | Entity, Entity, float → void | inferred-high, non testé en jeu. ViceJobs essaie tracteur, remorque, 1.0. Sens du troisième paramètre à confirmer |
| VEHICLE::IS_VEHICLE_ATTACHED_TO_TRAILER | Entity → bool | inferred-high. Candidat côté tracteur |
| VEHICLE::VI_IS_VEHICLE_ATTACHED_AS_TRAILER | Entity → bool | verified-descriptive. Candidat côté remorque |
| VEHICLE::VI_IS_VEHICLE_ATTACHED_TO_VEHICLE | Entity, Entity → bool | inferred-descriptive, non testé en jeu. Candidat pour identifier le couple dans les deux sens |
| _UNNAMED::DETACH_VEHICLE_FROM_TRAILER | Entity → void | inferred-medium, non testé en jeu. Essayer le tracteur en premier. Le préfixe VEHICLE du profil VISE ne correspond pas au nom ViceJS |
| ENTITY::DETACH_ENTITY | Entity, bool, bool → void | corroborated, non testé en jeu. Essai secondaire sur la remorque isolée, comme ViceJobs. Ne garantit pas la libération de la liaison routière |
| VEHICLE::GET_VEHICLE_TRAILER_VEHICLE | Entity, Any → bool | Le second argument est seulement un nombre ou bigint dans le pont JS. Aucune sortie Entity gérée. Exclure cet appel du pilote |

Le code de ViceJS compare les noms complets, passe les cellules brutes par valeur et retourne uniquement le résultat déclaré. Les tampons de sortie de la console ne sont pas disponibles dans vh.native. Ne jamais improviser une adresse pour GET_VEHICLE_TRAILER_VEHICLE. Conserver la remorque créée par le contrat, vérifier son existence et comparer ses deux champs bigint a et b. Deux objets JS représentant la même entité peuvent être distincts. Un modèle identique n’identifie pas la remorque.

**Preuves en jeu publiées.** Le [journal LARP du 25 décembre](https://github.com/0x000NULL/vicehook/blob/v0.38.0/docs/compat/larp-20261225-names.txt) confirme 2/2 observations côté tracteur et 3/3 côté remorque, y compris le résultat négatif lorsqu’on interroge le tracteur comme une remorque. Ce sont des observations de l’équipe du SDK dans un autre environnement. Elles ne valident pas les commandes. Le [dossier des noms](https://github.com/0x000NULL/vicehook/blob/v0.38.0/data/native-names.json#L11891-L11907) documente 16 appels dans six programmes pour le dételage, sur le véhicule tracteur. La [relation entre deux véhicules](https://github.com/0x000NULL/vicehook/blob/v0.38.0/data/native-names.json#L1919-L1933) est décrite à partir du cas d’une dépanneuse. Tester en premier le tracteur puis la remorque comme arguments. Ne pas présumer que la sellette d’une semi utilise cette relation.

**Validation physique du 30 décembre 2026.** Vodka Continued 1.1.5 en mode Legacy, ViceHook 0.38.0, ViceJS. Le Hauler et la remorque trailers du prototype 0.0.1 ont été créés par le mod. Le joueur observe l’attelage automatique en reculant vers la remorque. ViceHook.log confirme 0/0 à 14 m puis 1/1 à 7,5 m sans commande ATTACH du mod. Deux DETACH via Ctrl+5 passent les indicateurs du tracteur et de la remorque de 1/1 à 0/0 en moins de 100 ms, toujours à 0/0 au contrôle à 1,5 s. Un dételage physique est confirmé visuellement par le joueur. Entre les deux DETACH, les indicateurs reviennent à 1/1 à 5,4 m sans ATTACH journalisé du mod. La cause exacte reste inconnue et la proximité immédiate est suspectée. À 21 h 47 min 14 s, un ATTACH manuel via Ctrl+4 est suivi de 1/1 mais l’angle passe de 0° à 57° en 0,6 s, cette commande reste expérimentale. La répétabilité du dételage reste à valider avec la séquence dédiée. Réussite du prototype 0.0.1 pour ce couple de véhicules.

**Mise à jour du prototype 0.0.2.** La surveillance automatique lit les deux indicateurs natifs toutes les 250 ms. Deux relevés successifs concordants confirment un attelage (1/1) ou un dételage (0/0). Un état mixte est signalé comme ambigu sans modifier l’état confirmé. Ctrl+4 et Ctrl+5 sont désactivés en fonctionnement normal et ne forcent le couplage qu’après activation du mode diagnostic par Ctrl+8. Les [essais en jeu](tests-0.0.2.md) ont confirmé trois dételages natifs sur trois avec la croix droite et quatre détections d’attelage.

#### Protocole de validation physique

1. Sur une aire dégagée, relever les valeurs initiales pour un tracteur T, la remorque de mission A et une remorque B du même modèle. Commencer par un attelage manuel si le couple est compatible. Observer séparément les deux indicateurs et la relation T→A, A→T, T→B, B→T. Comparer avec ENTITY::IS_ENTITY_ATTACHED_TO_ENTITY et ENTITY::GET_ENTITY_ATTACHED_TO si nécessaire.
2. Refaire avec B puis, si possible, A reliée à un second tracteur pendant que T tire B. Les deux indicateurs isolés peuvent alors être vrais pour T et A. Seul un signal spécifique au couple peut autoriser la livraison. Si aucun ne discrimine A et B, refuser la validation automatique et tester un pont avec sortie typée.
3. Essayer l’attelage commandé une seule fois à l’arrêt en bonne position, séparément de l’accrochage automatique. Observer plusieurs images, avancer et tourner. Journaliser les changements et délais. Un retour void ne prouve rien.
4. Arrêter l’ensemble sur sol plat, demander le dételage une fois, observer la disparition de la relation puis avancer doucement de quelques mètres. A doit rester sur place. Réatteler ensuite. Si la commande échoue, tester l’action manuelle du jeu avant le détachement générique dans un essai distinct.
5. Répéter dix cycles par couple de modèles et dix contrôles négatifs. Exiger zéro mauvaise identification, dix séparations physiques et dix réattelages. Refaire après éloignement et disparition d’une entité. En cas d’ambiguïté, suspendre le contrat sans payer ni pénaliser. Garder le porteur comme solution de repli.

**Version.** La [0.38.1](https://github.com/0x000NULL/vicehook/blob/v0.38.1/docs/release-notes/0.38.1.md) corrige un risque de fermeture après échec de création suivi du chargement d’une sauvegarde. Le [différentiel](https://github.com/0x000NULL/vicehook/compare/v0.38.0...v0.38.1) ne modifie ni le pont JS ni les types. Évaluer ce correctif sur profil de test avant de multiplier les créations. Ne pas recharger pendant une création en cours.

**Sources primaires** — [guide JavaScript](https://github.com/0x000NULL/vicehook/blob/v0.38.0/docs/javascript.md), [types](https://github.com/0x000NULL/vicehook/blob/v0.38.0/js/types/vh.d.ts), [pont QuickJS](https://github.com/0x000NULL/vicehook/blob/v0.38.0/js/vicejs.cpp#L112-L201), [base de confiance](https://github.com/0x000NULL/vicehook/blob/v0.38.0/vscode/natives.json), [stockage Lua](https://github.com/0x000NULL/vicehook/blob/v0.38.0/docs/wiki/lua-settings-and-files.md). Comparaison locale avec ViceJobs 0.8.0, main.lua lignes 2491–2517. Son indicateur menuHooked confirme une demande, sans contrôle physique.

## 3. Première tournée jouable

Inspiration Euro Truck Simulator 2. Proposition à tester en complément du circuit court, une tournée longue sans interruption imposée, avec choix du fret au départ, manœuvre de précision facultative et recherche d’un chargement de retour. Comparer le plaisir de conduite et l’envie de repartir entre les deux formats.

**« Avant le coup de feu » — 12 à 18 minutes visées, à chronométrer.** Le premier écran présente un client, un chargement, un délai, la somme garantie à réception, la prime et les conditions d’annulation.

1. Au dépôt, le joueur prend un porteur prêté. Il choisit entre une livraison standard sans délai strict et la commande de produits frais d’un restaurant.
2. À l’enlèvement, il confirme le bon de chargement à l’arrêt. Le délai démarre seulement après confirmation. Un message récapitule le créneau et l’accès conseillé.
3. À mi-parcours, le restaurateur demande d’avancer la livraison. Le joueur peut conserver le contrat initial sans pénalité ou accepter une prime de 40 crédits pour la nouvelle heure. Aucune réponse en roulant n’est exigée.
4. Si le délai devient intenable, le joueur prévient à l’arrêt. Il perd la prime express mais conserve la confiance. Le silence après engagement coûte un point de relation.
5. À l’arrivée, la réception simple demande un arrêt stable dans la zone. La marche arrière dans l’axe du quai est facultative et récompensée. Le reçu détaille chaque montant.
6. Le client satisfait propose de ramener des caisses au dépôt. Refuser termine le service sans sanction. Accepter ajoute une courte mission et remplace le retour à vide.

**Question de conception à trancher par le jeu** — un joueur prend-il le retour pour le client, pour éviter de repartir à vide, ou seulement pour l’argent ? Tester une variante où le retour est payé au tarif normal, puis une où il ouvre une commande exclusive.

### Repérage sur le terrain

Le [site officiel de Rockstar](https://www.rockstargames.com/VI/only-in-leonida/leonida-keys) présente notamment les Keys, Port Gellhorn et Ambrosia. Les circuits ci-dessous sont des propositions. Les noms de sites précis viennent du fichier local de repérage et aucune accessibilité n’est garantie.

| Circuit candidat | Expérience recherchée | Vérification éliminatoire |
|---|---|---|
| Vanaro Shipping Terminal → commerce de Vice City | Boucle courte, sorties de port, dernier virage urbain | Portail franchissable, sortie sans marche arrière forcée, aire de réception libre |
| Entrepôt de Belville → magasin de Millport | Tournée de ravitaillement avec retour de palettes | Temps réel dans les deux sens et solution de demi-tour |
| Ambrosia → Port Gellhorn | Fret industriel, choix d’un créneau de quai | Trouver deux sites compatibles avant d’écrire les dialogues |
| Vice City → Keys | Livraison de frais, arbitrage entre délai et prudence | Vérifier les accès et le retour. Écarter le trajet si le détour imposé est trop long |

Pour chaque site, relever sur place le point d’approche, le centre du quai en trois dimensions, son orientation, la largeur utile, les véhicules acceptés, la sortie et une aire de secours. Tester jour et nuit, avec trafic et après retour dans la zone. N’activer que les couples véhicule/site validés.

### Trois extensions qui changent les décisions

- **Les trois garages.** Livrer des pièces à trois ateliers. Un mécanicien avance sa fermeture. Le joueur recompose l’ordre des arrêts ou transfère le dernier colis à un confrère en partageant les revenus. Chaque remise acquise reste payée.
- **Cinéma itinérant.** Transporter écran et projecteur. Un accès trop étroit oblige à choisir entre transbordement et livraison assistée. Le client régulier fournit ensuite un meilleur point d’accès.
- **Le quai occupé.** Le répartiteur propose l’attente indemnisée, un autre quai plus délicat ou une nouvelle heure. Simuler d’abord l’indisponibilité dans le contrat pour éviter de devoir modifier le trafic du monde.

## 4. Économie et progression à expérimenter

Utiliser un registre interne en crédits fictifs. Aucune écriture bancaire du jeu pour le premier prototype. Fixer la distance de référence après reconnaissance. Le détour, la marche arrière et le remorquage ne rallongent pas la facture.

**Barème d’essai** — brut = 100 + 20 × kilomètres de référence. Net = brut + primes acquises − retenue dégâts − frais annoncés. Retenue = brut × fraction de dommage supplémentaire, plafonnée à 40 % du brut. Plancher du net à zéro. Si les dégâts ne sont pas mesurables de manière fiable, désactiver la retenue et l’indiquer avant le départ.

| Exemple sur 8 km, frais de 30 | Calcul | Net |
|---|---|---:|
| Express et quai précis, aucun dégât | 260 + 40 + 20 − 30 | 290 |
| Retard annoncé, quai précis, 10 % de dégâts | 260 + 20 − 26 − 30 | 224 |
| Réception assistée, délai dépassé, cargaison intacte | 260 − 30 | 230 |

Le deuxième cas illustre un choix réel. Une manœuvre risquée peut coûter davantage que la prime. Les frais ne sont comptés qu’une fois. Un incident technique annule les retenues et n’affecte jamais la confiance.

**Progression proposée** — une relation par client de 0 à 5, départ à 2. Livraison conforme +1, retard annoncé accepté 0, promesse non tenue −1. À 3, accès aux retours réguliers. À 5, tournée réservée. Toujours conserver un contrat d’entrée indépendant de la réputation. Après validation du plaisir de conduite, ajouter au choix location, véhicule personnel puis bureau. Reporter les mensualités, la fatigue, la flotte de chauffeurs et les pannes aléatoires.

Comparer les crédits par minute sur le cycle complet, attente et retour inclus. Si une route rapporte plus de 25 % de mieux que les autres à difficulté équivalente sur dix essais, revoir d’abord la durée estimée et les accès.

## 5. Architecture minimale et risques

Créer un projet distinct du lanceur. Garder ViceJobs intact pour comparer les comportements. Le premier lot doit fonctionner sans ViceJobsBank, sans dépendance à une interface tierce et sans chargement simultané par deux systèmes.

| Composant | Responsabilité | Essai sans jeu |
|---|---|---|
| Contrats | Conditions, étapes, offres, délais, relation client | Rejouer une tournée avec une horloge fictive |
| Adaptateur de jeu | Lire véhicule, position et vitesse, poser un repère, transmettre une action | Remplacer les observations par une séquence de positions |
| Catalogue | Dépôts, quais, marchandises, textes français et anglais, compatibilités | Refuser un quai absent, un identifiant dupliqué ou une tournée sans sortie |
| Sauvegarde | Contrat actif, étapes validées, règlements, réputation, version | Interrompre chaque transition puis recharger deux fois |
| Présentation | Offre, consigne courte, choix à l’arrêt, reçu | Vérifier la compréhension sans carte ni son |

**Cycle** — disponible → accepté → au chargement → en route → à quai → livré → réglé. Autoriser suspension et abandon depuis chaque étape active. À la reprise, retrouver le dernier point sûr et contrôler le véhicule. Ne jamais conserver une référence temporaire du moteur comme identifiant permanent.

Une offre de retour est un contrat enfant lié au premier reçu. Chaque étape payée a une clé unique associant tournée et étape. Écrire le règlement, le solde et la réputation ensemble dans la nouvelle sauvegarde, conserver la précédente et ignorer les doublons. À la fermeture, supprimer uniquement les repères et objets créés par le mod. Prévoir une expiration de l’offre qui ne touche pas au trajet déjà réglé.

**Exemple de fiche de contenu originale** — format de travail indépendant du moteur, à tester avec des données locales. Les références de lieux restent provisoires.

```json
{
  "schema": 1,
  "id": "service.restaurant.01",
  "client": "restaurant.du.quai",
  "vehicle": "box_truck",
  "pickup": "depot.pilote",
  "dropoff": "restaurant.reception",
  "reference_km": 8,
  "clock_start": "loading_confirmed",
  "window_active_seconds": 720,
  "optional_offer": { "advance_seconds": 120, "bonus": 40 },
  "return_job": "service.caisses.01"
}
```

Le délai de 720 secondes illustre le format. Calibrer le créneau normal sur cinq passages prudents, avec une marge de 30 % sur la médiane. Suspendre l’horloge pendant les pauses détectées. Si le moteur ne permet pas de les identifier, garder les délais facultatifs. Les packs externes ne doivent apporter que des données. Un pack invalide doit être isolé avec indication du champ fautif.

### Essais qui déterminent le périmètre

| Risque | Protocole et seuil proposés | Décision si échec |
|---|---|---|
| Conflit de chargement ou de touches | Trois démarrages de référence puis trois avec le prototype. Ouvrir VISE, essayer le klaxon et quitter la mission | Isoler le profil de test et retirer toute dépendance au menu concerné |
| Faux attelage | Dix attelages réels, dix passages avec remorque proche mais libre, dont mouvement parallèle et séparation en virage. Exiger 10/10 vrais et 0/10 faux pour le pilote | Livrer en porteur. Garder la semi en expérimentation |
| Mauvaise remorque | Échanger deux remorques identiques et arriver avec la mauvaise | Ne valider que l’objet attribué. Sans identité fiable, retirer ce scénario |
| Quai injuste | Cabine seule dans la zone, remorque en travers, autre étage, puis cinq stationnements corrects | Réduire à une réception assistée. Pour la précision, contrôler l’arrière du chargement, l’angle et l’arrêt pendant deux secondes |
| Disparition, collision au chargement | S’éloigner, revenir et recharger à chaque phase | Proposer reprise au dernier dépôt, sans perte ni seconde récompense |
| Exploitation du paiement | Tourner en rond, confirmer deux fois, recharger juste avant et après le reçu | Bloquer la sortie si le solde ou la réputation changent deux fois |
| Guidage perdu | Remplacer le repère, interrompre puis reprendre la mission | Afficher le nom, l’accès et une commande pour rétablir le guidage |

Ces seuils servent à décider d’un premier essai. Ils ne prouvent pas la fiabilité à grande échelle.

## 6. Solo, coopération et serveur RP

**Solo recommandé pour démarrer.** Un répartiteur textuel et deux clients persistants suffisent pour mesurer l’intérêt du métier. Les scénarios restent jouables sans autre participant.

**Coopération ultérieure.** Un exploitant attribue le chargement, le chauffeur le prend en charge et un réceptionnaire signe. Simuler les rôles vacants. Chaque transfert conserve un numéro de bon et un responsable. Prévoir une reprise si le réceptionnaire quitte la session.

**Serveur persistant.** Condition préalable à toute estimation réseau, disposer d’une plateforme autorisée et documentée pour la cible, vérifier la synchronisation camion/remorque entre deux clients, la reprise après déconnexion et l’autorité du serveur sur le paiement. Le serveur réserve le fret et tranche les conflits, les clients affichent les consignes. Tester deux chauffeurs qui acceptent la même offre au même instant. Aucun support multijoueur validé dans cette étude. Ne pas charger ce prototype dans les services en ligne officiels.

## 7. Étapes et budget de décision

Estimation initiale en journées de travail pour une personne familiarisée avec Lua. La fourchette de 9–16 jours ne couvre pas la création d’un pont de persistance et ne constitue plus une estimation validée du prototype complet. Estimation conditionnée au bon fonctionnement de l’environnement existant, hors recherche de compatibilité moteur, diffusion et réseau.

| Lot | Charge | Livrable et condition de passage |
|---|---:|---|
| A · Lever les inconnues | 1–2 j | Script chargé, entrée configurable, repère rétabli, arrêt détecté, écriture et relecture d’un reçu. Décision porteur ou semi |
| B · Boucler une livraison | 3–5 j | Deux sites reconnus, un véhicule, une commande et un paiement unique. Cinq boucles sans blocage |
| C · Démontrer l’intérêt RP | 3–5 j | Offre express, renégociation, retour, relation sauvegardée, trois variantes de contrat |
| D · Stabiliser | 2–4 j | Reprise, abandon, contrôle des conflits, essai avec cinq joueurs et bilan des défauts |
| **Total indicatif** | **9–16 j** | **Prototype solo privé, sans promesse de date** |

**Première séance de deux heures.** Consacrer 20 minutes à vérifier le profil sans modification, 30 à reconnaître un dépôt et un commerce en porteur, 30 à chronométrer l’aller et le retour, 20 à observer un attelage si disponible et 20 à noter les blocages avec version, gabarit et accès. Si la semi est introuvable, poursuivre sur le porteur. Le premier livrable utile est une fiche de trajet réellement praticable.

**Test de jeu.** Cinq personnes découvrent le dépôt sans consigne orale. Séance de 45 minutes et entretien de dix minutes par personne. Alterner l’ordre des offres standard et express. Relever temps avant acceptation, erreurs au chargement, retours choisis, marge nette par minute et abandons. Demander « Qu’est-ce qui a changé pour ton prochain contrat ? » et « À quel moment as-tu eu envie d’arrêter ? ».

Décider de poursuivre si au moins quatre personnes terminent sans assistance, trois expliquent la conséquence de leur décision et trois repartent volontairement. Si deux bloquent au même endroit, corriger l’accès ou le message avant d’ajouter du contenu. Si les joueurs conduisent volontiers mais ignorent le client, retravailler la prochaine offre avant d’investir dans la gestion d’entreprise.

## Ressources et limites

- [Trucking Missions 1.5, Guadmaz](https://www.gta5-mods.com/scripts/trucking-missions) — description, historique, extensions communautaires et commentaires.
- [Rockstar Games, Leonida](https://www.rockstargames.com/VI/only-in-leonida/leonida-keys) — cadre géographique général. Les quais et durées restent à reconnaître.
- ViceJobs (copie locale) — version relevée dans manifest.ini. Voir aussi CHANGELOG.md, README.md, freight.txt, LICENSE et NOTICE.md. Le code porte une licence MIT. L’en-tête des lieux mentionne également des données CC BY 4.0. Pour une publication, tenir un registre de provenance et relever ses propres quais.
- Aucune reprise des missions, textes, marques graphiques ou binaires du mod d’origine prévue. Les choix de conception, valeurs, seuils et estimations sont des propositions, sans engagement de développement.

## Journal du projet

- 2026-12-30 — Idée de Vice Trucker RP et étude initiale. Le prototype 0.0.1 a ensuite permis un premier essai physique.
- 2026-12-30 — Détection automatique en 0.0.2 et [résultats de la session](tests-0.0.2.md).
