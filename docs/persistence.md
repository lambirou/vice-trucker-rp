# Persistance de la carrière

Le prototype 0.0.2 garde uniquement les références de la session. ViceJS 0.38.0 ne fournit aucune API de fichiers au script. Le journal de diagnostic ne doit pas servir de base de données.

## Piste de contribution à ViceJS

Avant une proposition en amont, vérifier la version courante et les discussions de maintenance. Si la fonctionnalité manque toujours, proposer un stockage par script, utilisable sans chemin arbitraire ni accès réseau. Les noms ci-dessous illustrent un contrat à discuter.

- `vh.storage.get(key)` renverrait une chaîne ou `null`.
- `vh.storage.set(key, value)` remplacerait atomiquement la dernière valeur valide.
- `vh.storage.remove(key)` supprimerait une clé du seul script appelant.

L’hôte choisirait le répertoire et isolerait les scripts. Limiter la taille et la fréquence des écritures, signaler les erreurs au script et préserver les données en cas d’interruption. Ne jamais écrire à chaque image.

## Critères avant de l’utiliser

1. Écrire une carrière fictive versionnée, quitter le jeu, redémarrer et vérifier le solde.
2. Interrompre une écriture et retrouver un état complet. Rejouer le dernier reçu sans doubler le paiement.
3. Vérifier les cas de quota dépassé, de stockage inaccessible, de JSON invalide et de migration.
4. Vérifier qu’un second script ne peut ni lire ni modifier les données du premier.
5. Persister des identifiants métier et reconstruire les véhicules au démarrage. Les références d’entités de la session précédente sont périmées.

Références — [limitations de ViceJS](https://github.com/0x000NULL/vicehook/blob/v0.38.0/docs/javascript.md#limits) et [pont QuickJS](https://github.com/0x000NULL/vicehook/blob/v0.38.0/js/vicejs.cpp).
