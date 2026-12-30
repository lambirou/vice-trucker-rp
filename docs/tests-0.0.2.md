# Essai en jeu de Vice Trucker RP 0.0.2

**30 décembre 2026 · Trois cycles complets, puis un quatrième attelage.** Les trois dételages ont été déclenchés avec la droite de la croix directionnelle. Le joueur a confirmé que la remorque est restée sur place les trois fois. Chaque séparation correspond à un passage de `1/1` à `0/0` dans le journal.

## Configuration et protocole

Windows, Vodka Continued 1.1.5 en mode Legacy, ViceHook 0.38.0 et ViceJS. Le journal indique le démarrage du script à 22:28:58.047. Les 23 tests automatisés ont réussi. Le fichier installé et le fichier compilé ont la même empreinte SHA-256.

```text
86148F092B9291D57884088812F3F8396E17B890540C6AE7BE36412F0814E22C
```

1. Créer un Hauler avec Ctrl+1 puis une remorque `trailers` avec Ctrl+2 au volant, à l’arrêt. Laisser le mode diagnostic désactivé.
2. Reculer dans l’axe, attendre la notification et contrôler que la remorque suit le tracteur.
3. À l’arrêt, dételer avec la croix droite, avancer et vérifier que la remorque reste sur place.
4. Répéter avec la même remorque. Comparer les observations aux lignes `[VTRP]` dans `mods/ViceHook.log`.

## Relevés du journal

Les heures indiquent la détection par le script. Le journal ne mesure pas le délai entre l’action du joueur et la notification.

| Heure locale | Événement | Tracteur / remorque | Distance | Angle |
|---|---|---|---:|---:|
| 22:38:56.914 | État initial | 0/0 | 14,0 m | 0° |
| 22:39:11.782 | Attelage | 1/1 | 7,3 m | 2° |
| 22:39:25.302 | Dételage | 0/0 | 6,4 m | 0° |
| 22:39:39.412 | Réattelage | 1/1 | 7,2 m | 1° |
| 22:40:27.399 | Dételage | 0/0 | 6,4 m | 0° |
| 22:41:41.842 | Réattelage | 1/1 | 7,1 m | 0° |
| 22:42:40.828 | Dételage | 0/0 | 6,4 m | 1° |
| 22:43:21.701 | Réattelage | 1/1 | 7,1 m | 1° |

Aucune commande de forçage, erreur du mod ou alerte d’état ambigu ne figure dans cette séquence. Le dernier état enregistré est attelé.

## Portée du résultat

Sur ce couple de modèles, le mod a détecté les trois séparations physiques observées. Les distances relevées sont des mesures entre les positions des véhicules. Elles ne définissent aucun seuil de détection. L’identification de la bonne remorque en présence de plusieurs ensembles et le comportement des autres modèles restent à tester.
