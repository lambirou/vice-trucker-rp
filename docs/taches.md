# Tâches — Vice Trucker RP

Ce document décompose l’[étude de conception](vice-trucker-rp.md) en tâches exécutables. Le [README](../README.md) décrit la version disponible, le [compte rendu de la 0.0.2](tests-0.0.2.md) consigne les essais en jeu et la note de [persistance de carrière](persistence.md) décrit la piste de stockage à valider.

## Ordre d’exécution recommandé

| Lot | Tâches à prendre dans l’ordre | Résultat à produire |
|---|---|---|
| A · Préparer | [T-01](#t-01) et [T-04](#t-04) en parallèle, puis [T-03](#t-03). [T-02](#t-02) uniquement pour la semi | Profil stable, véhicule choisi et fiche aller-retour entre deux sites |
| B · Livrer | [T-05](#t-05) → [T-08](#t-08) → [T-06](#t-06) | Cinq livraisons sans blocage ni double paiement |
| C · Fidéliser | [T-09](#t-09) → [T-07](#t-07) | Une décision du joueur modifie le prochain départ |
| D · Évaluer | [T-11](#t-11) pour la stabilité → [T-12](#t-12) | Bilan de cinq joueurs et décision de poursuivre |
| Suites conditionnelles | [T-10](#t-10) pour la carrière, extensions de T-11 après T-12, [T-13](#t-13) hors pilote | Décision séparée pour chaque extension du périmètre |

**Première séance de 2 h.** Vérifier le profil (20 min), reconnaître un dépôt et un commerce en porteur (30 min), chronométrer les deux sens (30 min), observer un attelage si disponible (20 min), puis consigner les accès, versions et blocages (20 min). Si la semi manque, consacrer ce temps au trajet retour.

## Lecture de ce plan

- Une case cochée signifie un résultat vérifié et rattaché à une preuve. Une case vide signifie un travail restant ou une vérification restant à rejouer.
- Pour clôturer une tâche, cocher les étapes applicables et joindre les résultats. Documenter les variantes écartées et les seuils manqués avec la décision prise. Un échec de la semi ne bloque pas la livraison en porteur.
- Suivre l’ordre des lots du tableau. Les numéros des tâches restent stables même si leur ordre d’exécution change.
- Les conditions de décision indiquent le résultat qui fait passer à la suite, le résultat qui impose un repli et le résultat qui impose un arrêt ou une suspension du périmètre concerné.
- Les seuils servent à décider du périmètre du pilote. Pour chaque changement de code, lancer `npm test` et consigner les essais physiques séparément.

## État de référence

Instantané relevé dans le dépôt au 30 décembre 2026. La version affichée du mod est 0.0.2.

### Travail déjà réalisé

- [x] Projet TypeScript distinct du lanceur, compilé en un script autonome pour ViceJS.
- [x] Séparation du code en domaine, application et adaptateurs. Les règles d’attelage, la session et les appels ViceJS sont testés séparément.
- [x] Création d’un Hauler par Ctrl+1 à pied et d’une remorque du modèle trailers par Ctrl+2 au volant, à l’arrêt.
- [x] Surveillance automatique des deux indicateurs natifs toutes les 250 ms, avec confirmation après deux relevés concordants.
- [x] Détection de l’attelage, du dételage et du réattelage du couple créé par le mod, avec journalisation dans ViceHook.log.
- [x] Signalement des états mixtes comme ambigus, sans modification du dernier état confirmé.
- [x] Interruption du suivi lorsqu’un véhicule disparaît, avec un message distinct d’un dételage natif.
- [x] Mode diagnostic fermé par défaut. Ctrl+8 ouvre les commandes forcées Ctrl+4 et Ctrl+5. Le contrôle à 1,5 s ne déclare jamais un succès sur le seul retour d’une commande sans effet.
- [x] Sonde expérimentale Ctrl+7 qui interroge la relation entre les deux véhicules connus dans les deux sens.
- [x] Refus documentés pour les créations et les commandes forcées hors contexte, notamment en mouvement, à distance excessive ou avec un angle excessif.
- [x] Vingt-trois tests automatisés réussis hors jeu, couvrant le domaine, la session simulée et l’installation réversible.
- [x] Essai en jeu de la 0.0.2 avec trois cycles complets et un quatrième attelage. Les trois dételages déclenchés par la croix directionnelle droite ont été confirmés visuellement, la remorque restant sur place.
- [x] Déploiement et désinstallation réversibles avec refus de remplacement d’un fichier modifié ou non reconnu, plus empreinte SHA-256 du script compilé.
- [x] Piste de persistance étudiée dans docs/persistence.md, avec des noms de fonctions proposés à titre de contrat de discussion et cinq épreuves à faire passer avant usage.

### Limites connues au démarrage du plan

- Les deux indicateurs décrivent chaque véhicule séparément. Ils suffisent pour le couple unique créé par le prototype. Ils ne prouvent pas, à eux seuls, que le tracteur tire la remorque attribuée par un contrat lorsqu’un second ensemble circule à proximité.
- Les essais physiques portent sur le couple Hauler et trailers. Les autres modèles et gabarits restent à valider.
- Un attelage manuel expérimenté en 0.0.1 a produit une rotation de 57 degrés en 0,6 s après des indicateurs concordants. La commande d’attelage forcé reste expérimentale.
- La relation spécifique entre deux véhicules, interrogée par la sonde Ctrl+7, n’a pas encore été éprouvée en jeu dans un scénario à deux ensembles.
- ViceJS 0.38.0 n’offre aucune API de fichiers au script. La future carrière du pilote restera en mémoire de session et les références d’entités perdent leur validité entre les sessions.
- Les quais du catalogue local freight.txt sont des positions approximatives. Aucun couple véhicule et site n’est validé pour une livraison automatique à ce stade.
- Aucun contrat, aucun gain, aucune relation client et aucun reçu ne sont encore gérés par le mod.

<a id="t-01"></a>

## T-01 — Socle technique et environnement de référence

Statut — Partiellement réalisé. Le chargement de ViceJS, la compilation et le prototype d’attelage existent. Au 30 décembre 2026, les trois démarrages sans prototype et un démarrage avec prototype sont consignés dans les [essais T-01](essais/t01-environnement.md). La commande de dépôt configurable est implémentée et testée hors jeu. Les essais interactifs et l’évaluation de ViceHook 0.38.1 restent à faire.

Dépendances — Aucune.

Étapes

- [x] Compiler le projet en TypeScript strict avec les types de la version ciblée et produire un script autonome sans import résiduel à la racine de mods/js.
- [x] Vérifier le chargement du plugin et du script dans ViceHook.log.
- [x] Isoler les appels ViceJS dans des adaptateurs et garder les règles testables hors jeu.
- [x] Effectuer trois démarrages sans le prototype et comparer les journaux de chargement. Résultats dans les [essais T-01](essais/t01-environnement.md).
- [ ] Effectuer trois démarrages avec le prototype et comparer les journaux. Un démarrage sur trois réussi au 30 décembre 2026 ; deux restent à faire.
- [ ] Essayer pendant ces démarrages l’ouverture de VISE, le klaxon et les raccourcis du prototype, afin de relever les conflits de chargement et de touches.
- [x] Implémenter une commande configurable pour une future interaction au dépôt, avec preuve journalisée et tests automatisés. Touche par défaut F6, configuration à la compilation dans `vtrp.config.json`, 33 tests réussis, bundle redéployé. La touche n’a pas encore été éprouvée en jeu réel.
- [ ] Confirmer en jeu les touches libres retenues pour le dépôt et relever les conflits éventuels avec VISE, le klaxon et les raccourcis du prototype. F4 a ouvert la carte du jeu pendant B1, F5 reste occupée par le mode à pied et le commentaire de `bindings.ini` mentionne F6 pour le verrouillage du curseur.
- [ ] Évaluer ViceHook 0.38.1 sur un profil de test avant de multiplier les créations de véhicules. Fermer complètement le jeu après un échec de création avant tout rechargement de sauvegarde.
- [ ] Consigner pour chaque essai la version du jeu, la version de Vodka Continued, la version de ViceHook, le mode Legacy ou équivalent, les gabarits utilisés et les blocages observés.

Critères de validation

- [ ] Aucun échec de chargement imputable au prototype sur les trois démarrages du profil complet.
- [ ] Aucun conflit de touche bloquant pour le pilote, ou contournement configurable déjà identifié.
- [ ] Fiche d’environnement remplie pour chaque configuration réellement testée.

Décision — Si le chargement des scripts reste instable, suspendre l’intégration des contrats et stabiliser d’abord le profil de test. Si le correctif 0.38.1 passe le profil de test, l’adopter comme référence pour la suite et rejouer les essais d’attelage sur cette version.

<a id="t-02"></a>

## T-02 — Identifier la remorque du contrat et valider l’attelage physique

Statut — À faire. Le prototype sait suivre le couple qu’il a créé. Il reste à prouver l’identification du couple en présence d’un second ensemble, puis à éprouver les commandes et les autres modèles.

Dépendances — T-01.

Étapes

- [ ] Étendre le diagnostic de `src/application/session.ts` pour suivre séparément T, A et B. Ctrl+7 ne sonde actuellement qu’un couple. Comparer les deux champs `a` et `b` de chaque identifiant de session et vérifier l’existence des véhicules.
- [ ] Sur une aire dégagée, relever les valeurs initiales pour le tracteur T, la remorque attribuée A et une remorque B du même modèle.
- [ ] Commencer par un attelage manuel si le couple est compatible. Observer séparément l’indicateur du tracteur, l’indicateur de la remorque, la relation T vers A, la relation A vers T, la relation T vers B et la relation B vers T.
- [ ] Comparer ces relevés avec les primitives d’attachement entre entités prévues par le SDK si les premiers signaux prêtent à confusion.
- [ ] Refaire le parcours avec B, puis relier si possible A à un second tracteur pendant que T tire B.
- [ ] Échanger deux remorques identiques et arriver à réception avec la mauvaise remorque.
- [ ] Essayer l’attelage commandé une seule fois, à l’arrêt et en bonne position, séparément de l’accrochage automatique. Observer plusieurs images puis avancer et tourner. Journaliser les changements et les délais.
- [ ] Arrêter l’ensemble sur sol plat, demander le dételage une fois, observer la disparition de la relation, avancer de quelques mètres et vérifier que A reste sur place. Réatteler ensuite.
- [ ] Si la commande de dételage échoue, essayer l’action manuelle du jeu avant le détachement générique, dans un essai distinct et journalisé.
- [ ] Répéter dix cycles par couple de modèles et dix contrôles négatifs. Refaire un contrôle après éloignement et après disparition d’une entité.
- [ ] Rejouer la procédure sur chaque nouveau couple tracteur et remorque avant de l’autoriser dans un contrat.

Critères de validation

- [ ] Dix attelages réels détectés et dix séparations physiques observées, avec dix réattelages réussis.
- [ ] Zéro mauvaise identification sur les dix contrôles négatifs, y compris le mouvement parallèle, la proximité avec une remorque libre et la séparation en virage.
- [ ] La sonde distingue T avec A de T avec B, même si les deux indicateurs individuels valent 1.
- [ ] La sonde indique explicitement toute ambiguïté dans le journal. Vérifier le blocage du règlement en T-09.

Décision — Si aucun signal spécifique au couple ne discrimine A et B, retirer la validation automatique de la semi-remorque du pilote, livrer en porteur et garder la semi en expérimentation. Un pont avec une sortie typée pour la relation entre véhicules devient alors la piste technique à évaluer avant tout retour de la semi dans les contrats. Si un pont est adopté, rejouer intégralement cette tâche avant de rouvrir le périmètre.

<a id="t-03"></a>

## T-03 — Trancher le périmètre du pilote entre porteur et semi-remorque

Statut — À faire. Le porteur prêté permet de commencer immédiatement.

Dépendances — Aucune pour choisir le porteur. Résultats de T-02 pour autoriser une semi.

Étapes

- [ ] Pour la semi, dresser le tableau des couples tracteur et remorque testés, avec le nombre de cycles réussis, le nombre de faux positifs et les angles et distances observés.
- [ ] Pour la semi, vérifier le seuil du pilote sur le risque de faux attelage et sur le risque de mauvaise remorque.
- [ ] Choisir le véhicule du premier service rémunéré et celui de la première tournée jouable.
- [ ] Inscrire dans un compte rendu daté les modèles autorisés, les modèles expérimentaux et les modèles exclus du pilote.
- [ ] Fournir à T-05 la liste des véhicules autorisés. Pour le porteur, vérifier la prise en main et le transport sans remorque.

Critères de validation

- [ ] Semi uniquement · Dix vrais attelages sur dix et zéro faux attelage sur dix pour le périmètre retenu.
- [ ] Semi uniquement · Zéro validation d’une mauvaise remorque sur les scénarios d’échange de T-02.
- [ ] Décision écrite avec ses preuves, relue avant la création du catalogue de tournées.

Décision — Si le seuil passe pour la semi sur un couple donné, autoriser ce couple dans le pilote. Si le seuil échoue, démarrer le pilote en porteur prêté et poursuivre la semi en laboratoire. Cette décision conditionne la fiche de contenu de T-05 et les livraisons de T-06.

<a id="t-04"></a>

## T-04 — Reconnaître les sites et les circuits

Statut — À faire. Le fichier local freight.txt fournit quatre-vingt-onze positions approximatives comme base de repérage. La [préparation T-04](essais/t04-reconnaissance.md) donne une liste courte indicative et les distances à vol d’oiseau. Aucune visite avec le gabarit visé n’a encore été réalisée, aucun site n’est validé.

Dépendances — Aucune pour la reconnaissance en porteur. T-03 pour l’ajout d’un couple semi-remorque au périmètre autorisé.

Étapes

- [ ] Choisir un dépôt pilote et un commerce destinataire pour le circuit court.
- [ ] Visiter chaque site candidat avec le gabarit visé. Relever le point d’approche, le centre du quai en trois dimensions, son orientation, la largeur utile, les véhicules acceptés, la sortie et une aire de secours.
- [ ] Vérifier les conditions éliminatoires du circuit retenu. Pour Vanaro Shipping Terminal vers un commerce de Vice City, il faut un portail franchissable, une sortie sans marche arrière forcée et une aire de réception libre. Pour Entrepôt de Belville vers un magasin de Millport, il faut le temps réel dans les deux sens et une solution de demi-tour.
- [ ] Si le circuit court échoue ou pour une extension, chercher deux sites compatibles avant d’écrire les dialogues des circuits Ambrosia vers Port Gellhorn et Vice City vers les Keys.
- [ ] Si ce parcours est étudié, écarter le trajet vers les Keys si le détour imposé est trop long après reconnaissance des accès et du retour.
- [ ] Tester chaque site de jour et de nuit, avec le trafic habituel et après un retour dans la zone.
- [ ] Consigner les temps réels aller et retour, le nombre de manœuvres forcées et tout blocage avec le gabarit et l’accès concernés.

Critères de validation

- [ ] Au moins deux sites reconnus et praticables pour le premier service rémunéré, avec un point d’approche et une aire de réception consignés.
- [ ] Aucun couple véhicule et site activé sans visite complète avec ce gabarit.
- [ ] Fiche de trajet praticable remplie pour chaque circuit candidat retenu ou écarté, avec le motif du choix.

Décision — N’activer que les couples véhicule et site validés. Si un site échoue sur l’accès ou la sortie, le retirer du pilote et travailler sur le circuit suivant de la liste plutôt que d’atténuer la condition de validation.

<a id="t-05"></a>

## T-05 — Définir le contrat et le cycle de vie de la tournée

Statut — À faire. Le prototype ne gère encore ni contrat ni paiement. Le rapport propose un cycle et une fiche de contenu à formaliser dans un format indépendant du moteur.

Dépendances — T-03 et T-04. Démarrage possible en parallèle dès que le véhicule du pilote est choisi.

Étapes

- [ ] Définir les identifiants permanents du contrat, du client, du véhicule, du dépôt et du point de livraison. L’ordre du catalogue ne doit jamais identifier un contrat.
- [ ] Écrire la fiche de contenu au format proposé dans l’étude, avec un schéma versionné et des références de lieux provisoires remplacées par les sites reconnus en T-04.
- [ ] Définir le cycle disponible, puis accepté, puis au chargement, puis en route, puis à quai, puis livré, puis réglé.
- [ ] Autoriser la suspension et l’abandon depuis chaque étape active. À la reprise, revenir au dernier point sûr et contrôler le véhicule du contrat.
- [ ] Interdire l’usage d’une référence temporaire du moteur comme identifiant permanent.
- [ ] Définir l’offre de retour comme un contrat enfant lié au premier reçu, avec une expiration qui ne touche pas le trajet déjà réglé.
- [ ] Donner à chaque étape payée une clé unique associant la tournée et l’étape, pour ignorer les doublons de règlement.
- [ ] Implémenter les transitions dans `src/domain/` et l’orchestration dans `src/application/`. Rejouer le cycle avec une horloge fictive, des positions simulées et une annulation à chaque étape.
- [ ] Prévoir la possibilité d’un pack externe limité aux données. Un pack invalide est isolé avec l’indication du champ fautif.

Critères de validation

- [ ] Une fiche complète décrit le premier service sans délai strict et la commande de produits frais du restaurant.
- [ ] Le validateur refuse un quai absent, un identifiant dupliqué et une tournée sans sortie.
- [ ] Chaque transition du cycle a une action d’entrée, une action de sortie et un état de reprise écrits.

Décision — Si un champ de la fiche dépend d’une information non disponible dans ViceJS, retirer ce champ du pilote plutôt que de le simuler par une supposition. Les textes français et anglais des fiches restent dans le catalogue de données.

<a id="t-06"></a>

## T-06 — Boucler la première livraison payée

Statut — À faire. C’est le premier service rémunéré du rapport, avec un véhicule prêté avant l’achat d’un bureau.

Dépendances — T-01, T-03, T-04, T-05 et T-08.

Étapes

- [ ] Présenter au dépôt un premier écran avec le client, le chargement, le délai éventuel, la somme garantie à réception, la prime et les conditions d’annulation.
- [ ] Faire prendre par le joueur le porteur prêté du pilote, ou la semi-remorque si T-03 l’a autorisée pour ce couple.
- [ ] Confirmer le bon de chargement à l’arrêt. Démarrer le délai seulement après cette confirmation.
- [ ] Afficher un message récapitulatif du créneau et de l’accès conseillé au chargement.
- [ ] Poser un repère de destination et fournir un moyen de le rétablir. Afficher aussi le nom du lieu et son adresse en secours.
- [ ] Détecter l’arrivée par un arrêt stable dans la zone de réception. Garder la marche arrière dans l’axe du quai comme une manœuvre facultative et récompensée, jamais comme une condition du paiement de base.
- [ ] Produire un reçu détaillant chaque montant. Refuser un second paiement pour la même étape.
- [ ] Vérifier en mémoire que le reçu, le solde et la relation sont mis à jour ensemble une seule fois.
- [ ] À la fermeture de la tournée, supprimer uniquement les repères et les objets créés par le mod.

Critères de validation

- [ ] Deux sites reconnus, un véhicule, une commande et un paiement unique pour une boucle complète.
- [ ] Cinq boucles complètes sans blocage, avec un reçu par boucle et aucun doublon de solde ou de réputation.
- [ ] Le joueur peut terminer la boucle sans dépendre de ViceJobsBank, d’une interface tierce ni d’un chargement simultané par deux systèmes.

Décision — Si la réception précise échoue sur le gabarit validé, réduire la réception au mode assisté prévu en T-09 et garder la prime de précision comme un bonus. Si la boucle complète bloque à un endroit répété, corriger l’accès ou le message avant d’ajouter la renégociation de T-07.

<a id="t-07"></a>

## T-07 — Ajouter la renégociation et la promesse au client

Statut — À faire. Cette tâche porte la valeur différenciante du projet. Le client se souvient des décisions du joueur et la fin d’une tournée modifie le départ suivant.

Dépendances — T-06 et T-09.

Étapes

- [ ] À mi-parcours, afficher la demande du restaurateur qui souhaite avancer la livraison et propose 40 crédits de prime.
- [ ] Permettre de conserver le contrat initial sans pénalité. Aucune réponse n’est exigée pendant la conduite. Le choix se fait à l’arrêt.
- [ ] Si le délai devient intenable, permettre de prévenir le client à l’arrêt. La prime express est perdue et la confiance est conservée.
- [ ] Appliquer un point de relation en moins lorsque le joueur garde le silence après engagement et laisse expirer le délai sans prévenir.
- [ ] Faire proposer par le client satisfait un retour des caisses. Créer le contrat enfant si le joueur accepte. Vérifier que le refus ou l’expiration ne modifie pas le premier reçu. Tester une variante où le retour est payé au tarif normal, puis une variante où il ouvre une commande exclusive.
- [ ] Relever pour chaque variante le motif du choix du retour, l’envie de repartir et le temps passé sur le cycle complet.

Critères de validation

- [ ] Les quatre issues de la commande express sont jouables sans pénalité cachée. Refus de l’avance sans sanction, avance acceptée payée une fois, retard annoncé sans perte de confiance, retard silencieux après engagement avec perte d’un point et du retour.
- [ ] Le reçu distingue la prime express, la prime de manœuvre et la retenue éventuelle.
- [ ] La conséquence de la décision est lisible au départ du contrat suivant.

Décision — Si les joueurs conduisent volontiers mais ignorent le client, retravailler la prochaine offre avant d’investir dans la gestion d’entreprise. Le choix entre retour payé au tarif normal et commande exclusive se tranche sur les relevés de T-07 et sur l’entretien prévu en T-12.

<a id="t-08"></a>

## T-08 — Poser l’économie, la relation et la progression minimale

Statut — À faire. Le rapport propose un barème d’essai et une relation client de zéro à cinq. Aucun registre de crédits n’existe encore dans le mod.

Dépendances — T-05. Tester le calcul hors jeu avant son intégration dans T-06.

Étapes

- [ ] Créer un registre interne en crédits fictifs. Aucune écriture bancaire du jeu pour le premier prototype.
- [ ] Fixer la distance de référence de chaque tournée après reconnaissance en T-04. Le détour, la marche arrière et le remorquage ne rallongent pas la facture.
- [ ] Calculer `brut = 100 + 20 × km de référence` et `net = max(0, brut + primes − retenue − frais)`. Prévoir 40 crédits pour l’express et 20 pour le quai précis.
- [ ] Plafonner la retenue dégâts à quarante pour cent du brut, avec une fraction de dommage supplémentaire, et plancher le net à zéro.
- [ ] Si les dégâts ne sont pas mesurables de manière fiable, désactiver la retenue et l’indiquer avant le départ. Un incident technique annule les retenues et n’affecte jamais la confiance.
- [ ] Compter chaque frais une seule fois et vérifier les trois exemples chiffrés du rapport sur huit kilomètres avec trente crédits de frais.
- [ ] Mettre en place une relation par client sur une échelle de zéro à cinq, avec un départ à deux. Livraison conforme plus un, retard annoncé accepté zéro, promesse non tenue moins un.
- [ ] Ouvrir les retours réguliers à partir du niveau trois et la tournée réservée au niveau cinq. Toujours conserver un contrat d’entrée indépendant de la réputation.
- [ ] Préparer le calcul des crédits par minute sur le cycle complet, attente et retour inclus. Comparer les routes en T-12 si plusieurs sont disponibles.

Critères de validation

- [ ] Sur 8 km avec 30 de frais, obtenir 290 avec les deux primes, 224 avec la précision seule et 10 % de dégâts, 230 sans prime ni dégât.
- [ ] Rejouer deux fois la même clé de règlement en mémoire sans doubler le solde ni la réputation.
- [ ] Un incident technique annule les retenues et laisse la relation inchangée.

Décision — Si une route rapporte plus de vingt-cinq pour cent de mieux qu’une autre à difficulté équivalente sur dix essais, revoir d’abord la durée estimée et les accès de cette route. Reporter la location, le véhicule personnel, le bureau, les mensualités, la fatigue, la flotte de chauffeurs et les pannes aléatoires après la validation du plaisir de conduite.

<a id="t-09"></a>

## T-09 — Prouver les réceptions, les délais et les cas limites

Statut — À faire. Cette tâche couvre les risques du rapport qui déterminent le périmètre de livraison et de chronométrage.

Dépendances — T-06. Appliquer les essais de remorque uniquement aux couples autorisés en T-03. Simuler les rechargements en mémoire jusqu’à T-10.

Étapes

- [ ] Tester les erreurs de positionnement avec la cabine seule dans la zone, la remorque en travers, un autre étage, puis cinq stationnements corrects avec le gabarit visé.
- [ ] Pour la réception précise, contrôler l’arrière du chargement, l’angle et l’arrêt pendant deux secondes.
- [ ] Calibrer le créneau normal de la commande express sur cinq passages prudents, avec une marge de trente pour cent sur la médiane.
- [ ] Suspendre l’horloge pendant les pauses détectées. Si le moteur ne permet pas de les identifier, garder les délais facultatifs et le dire avant le départ.
- [ ] Tester la disparition et la collision au chargement en s’éloignant, en revenant et en rechargeant à chaque phase du cycle.
- [ ] Vérifier le paiement unique en tournant en rond, en confirmant deux fois et en rechargeant juste avant et juste après le reçu.
- [ ] Tester le guidage perdu en remplaçant le repère, en interrompant la mission puis en la reprenant.
- [ ] Pour la semi, présenter B à la place de A et simuler un état ambigu. Suspendre le contrat sans paiement ni pénalité et afficher le motif.
- [ ] Vérifier qu’un état ambigu d’attelage, un véhicule disparu ou un repère perdu propose une reprise au dernier dépôt, sans perte des étapes payées et sans seconde récompense.

Critères de validation

- [ ] La réception assistée passe sur les cinq stationnements corrects et refuse les cas de cabine seule, de remorque en travers et d’autre étage.
- [ ] Aucun double crédit ni double changement de réputation sur les essais d’exploitation.
- [ ] Le joueur peut toujours retrouver le lieu grâce au nom, à l’adresse et à une commande de rétablissement du guidage.
- [ ] Le délai démarre après la confirmation du chargement et reste suspendu pendant les pauses détectées.

Décision — Si le quai précis échoue, réduire à la réception assistée. Si les pauses ne sont pas identifiables, garder les délais facultatifs. Si aucun signal fiable n’identifie la bonne remorque, retirer ce scénario du pilote conformément à T-02.

<a id="t-10"></a>

## T-10 — Persister la carrière entre les sessions

Statut — Bloquée par l’absence d’API de fichiers dans ViceJS 0.38.0. La piste de contribution et les épreuves sont déjà écrites dans docs/persistence.md. Aucune sauvegarde de carrière n’est annoncée dans la version actuelle.

Dépendances — T-05 pour le schéma de sauvegarde, T-06 et T-08 pour les données à conserver. Le développement du mod de carrière peut avancer en mémoire de session pendant l’attente du stockage.

Étapes

- [ ] Vérifier la version courante de ViceJS et les discussions de maintenance avant toute proposition en amont.
- [ ] Si la fonctionnalité manque toujours, proposer un stockage par script sans chemin arbitraire ni accès réseau, avec une lecture qui renvoie une chaîne ou une valeur absente, une écriture atomique de la dernière valeur valide et une suppression limitée au seul script appelant.
- [ ] Faire choisir l’emplacement par l’hôte, isoler les scripts les uns des autres, limiter la taille et la fréquence des écritures, signaler les erreurs au script et préserver les données en cas d’interruption.
- [ ] Ne jamais écrire à chaque image. Écrire aux transitions du cycle, lors des règlements et lors des changements de relation.
- [ ] Persister le contrat actif, les étapes validées, les règlements, la réputation, les identifiants métier permanents et la version du format.
- [ ] Garder la sauvegarde précédente pendant une écriture. Ignorer un reçu rejoué et interdire un second crédit pour la même clé d’étape.
- [ ] Reconstruire les véhicules au démarrage du jeu à partir des identifiants métier. Ne jamais réutiliser une référence d’entité d’une session précédente.
- [ ] Préparer la migration avec une copie avant conversion et la mise de côté d’un pack absent, sans jamais identifier un contrat par sa position dans le catalogue.

Critères de validation

- [ ] Une carrière fictive versionnée est écrite, le jeu est fermé complètement, puis le solde et la réputation sont relus au redémarrage.
- [ ] Une écriture interrompue laisse un état complet. Le dernier reçu rejoué ne double ni le solde ni la réputation.
- [ ] Les cas de quota dépassé, de stockage inaccessible, de JSON invalide et de migration produisent un refus explicite sans corruption de la sauvegarde précédente.
- [ ] Un second script ne peut ni lire ni modifier les données du premier.
- [ ] Chaque transition interrompue puis rechargée deux fois ramène le contrat au dernier point sûr.

Décision — Si l’épreuve d’écriture, de fermeture, de redémarrage et de relecture échoue, ne pas annoncer de sauvegarde intersession et poursuivre le pilote avec une carrière de session. Évaluer alors un hôte QuickJS dédié avec un stockage borné et des fonctions de lecture typées, ou une cible Lua pour la couche d’intégration. Un plugin compagnon seul ne crée pas de canal de communication avec ViceJS.

<a id="t-11"></a>

## T-11 — Stabiliser le prototype et préparer les extensions

Statut — À faire après la première tournée bouclée. Le rapport range ces extensions après la démonstration de l’intérêt du métier.

Dépendances — T-07 pour la stabilisation en session. T-10 uniquement pour les reprises après fermeture. Réserver les extensions à une décision favorable en T-12.

Étapes

- [ ] Boucler la reprise après interruption à chaque phase du cycle, avec le contrôle du véhicule du contrat à la reprise.
- [ ] Boucler l’abandon propre depuis chaque étape active, avec la conservation des étapes déjà payées.
- [ ] Rejouer les contrôles de chargement, de touches et d’abandon sur le profil final. Vérifier que les consignes se comprennent sans carte ni son.
**Extensions facultatives après T-12**

- [ ] Préparer les trois extensions comme des variantes de contrat, sans les activer avant leur reconnaissance propre.
- [ ] Pour les trois garages, livrer des pièces à trois ateliers, recomposer l’ordre des arrêts quand un mécanicien avance sa fermeture et partager les revenus d’un transfert du dernier colis à un confrère. Chaque remise acquise reste payée.
- [ ] Pour le cinéma itinérant, transporter l’écran et le projecteur, proposer le transbordement ou la livraison assistée sur l’accès trop étroit et faire fournir ensuite un meilleur point d’accès par le client régulier.
- [ ] Pour le quai occupé, simuler d’abord l’indisponibilité du quai dans le contrat, avec une attente indemnisée, un autre quai plus délicat ou une nouvelle heure proposés par le répartiteur.
- [ ] Avant diffusion, vérifier les conditions applicables, les licences et les versions testées. Tenir un registre de provenance pour toute donnée reprise. Relever ses propres quais pour une publication et ne prévoir aucune reprise des missions, textes, marques graphiques ou binaires du mod d’origine.

Critères de validation

- [ ] Reprise, abandon et guidage rétabli passent à chaque phase sans perte ni seconde récompense.
- [ ] Chaque extension activée repose sur des sites et des gabarits reconnus en T-04.
- [ ] Aucun chargement simultané par deux systèmes ne subsiste sur le profil du pilote.

Décision — Le quai occupé reste simulé dans le contrat tant que modifier le trafic du monde n’est pas nécessaire. La tournée longue sans interruption imposée, avec choix du fret au départ, manœuvre de précision facultative et recherche d’un chargement de retour, se compare au circuit court sur le plaisir de conduite et l’envie de repartir avant de remplacer le format de référence.

<a id="t-12"></a>

## T-12 — Tester avec des joueurs et décider de poursuivre

Statut — À faire lorsque la première tournée jouable est bouclable par une personne qui découvre le dépôt.

Dépendances — Partie stabilisation de T-11. Les extensions et la sauvegarde intersession sont facultatives.

Étapes

- [ ] Réunir cinq personnes qui découvrent le dépôt sans consigne orale. Prévoir une séance de quarante-cinq minutes et un entretien de dix minutes par personne.
- [ ] Alterner l’ordre des offres standard et express entre les participants.
- [ ] Chronométrer la tournée complète visée à douze à dix-huit minutes et distinguer le temps de conduite, le temps d’attente et le temps de retour.
- [ ] Relever le temps avant acceptation, les erreurs au chargement, les retours choisis, la marge nette par minute et les abandons.
- [ ] Demander ce qui a changé pour le prochain contrat et à quel moment l’envie d’arrêter est apparue.
- [ ] Comparer le circuit court et, si la variante existe, la tournée longue sur le plaisir de conduite et l’envie de repartir.

Critères de validation

- [ ] Au moins quatre personnes terminent la tournée sans assistance.
- [ ] Au moins trois personnes expliquent la conséquence de leur décision pour le contrat suivant.
- [ ] Au moins trois personnes repartent volontairement pour un trajet supplémentaire.
- [ ] Aucun blocage commun à deux personnes ne subsiste sans correction de l’accès ou du message.

Décision — Si deux personnes bloquent au même endroit, corriger l’accès ou le message avant d’ajouter du contenu. Si les joueurs conduisent volontiers mais ignorent le client, retravailler la prochaine offre avant d’investir dans la gestion d’entreprise. Si les seuils de validation passent, poursuivre vers les extensions de T-11 et la persistance de T-10. Sinon, consigner l’échec et le motif dans le journal du projet avant tout élargissement.

<a id="t-13"></a>

## T-13 — Coopération et serveur de rôle, budget séparé

Statut — Hors pilote solo. Aucun support multijoueur n’est validé dans l’étude. Le prototype actuel ne doit pas être chargé dans les services en ligne officiels.

Dépendances — T-12, plus une plateforme réseau autorisée et documentée pour la cible.

Étapes

- [ ] Disposer d’une plateforme autorisée et documentée avant toute estimation réseau.
- [ ] Vérifier la synchronisation du camion et de la remorque entre deux clients.
- [ ] Vérifier la reprise après déconnexion et l’autorité du serveur sur le paiement.
- [ ] Tester deux chauffeurs qui acceptent la même offre au même instant.
- [ ] Pour la coopération, faire attribuer le chargement par un exploitant, le prendre en charge par un chauffeur et le signer par un réceptionnaire, avec des rôles vacants simulés et un numéro de bon conservé à chaque transfert.
- [ ] Prévoir la reprise du rôle de réceptionnaire s’il quitte la session.

Critères de validation

- [ ] Le serveur réserve le fret et tranche les conflits. Un seul chauffeur obtient une offre disputée.
- [ ] Le paiement reste sous l’autorité du serveur et aucun doublon ne survit à une déconnexion.
- [ ] Chaque transfert conserve son numéro de bon et son responsable.

Décision — Si le besoin central devient la coopération humaine, valider la plateforme réseau avant de bâtir l’économie coopérative. Tant que cette condition n’est pas remplie, maintenir le périmètre solo hors ligne et ne charger le prototype dans aucun service en ligne officiel.

L’estimation initiale du rapport allait de neuf à seize journées pour une personne familiarisée avec Lua, hors création d’un pont de persistance, hors recherche de compatibilité moteur, hors diffusion et hors réseau. Le socle déjà réalisé en 0.0.2 réduit le lot A sans supprimer les vérifications de T-01 à T-03. Cette fourchette reste indicative et ne constitue pas un engagement de date.
