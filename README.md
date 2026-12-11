# MULPS TRAVEL AGENCY

Portail administratif et site officiel de MULPS TRAVEL AGENCY, basée à Kampala, en Ouganda.

## Administration

L'espace administratif comprend :
- Journal de contrôle des opérations, avec filtres et détails avant/après.
- Fiches clients centralisées, recherche et historique des demandes et paiements.
- Registre des dépenses avec correction et annulation historisées.
- Rapport financier : encaissements, dépenses et résultat opérationnel estimé.
- Notifications et actualisation automatique des demandes, clients, finances et journaux.
- Gestion des comptes Secrétariat par activation/désactivation, sans effacer les historiques.
- Contrôles de rôles, limitation des tentatives et contrôles d'origine.

## Sauvegarde de la base

Dans l'espace DG, ouvrir **Sécurité & sauvegardes** et saisir le mot de passe DG pour télécharger une archive .enc.
L'archive contient les données applicatives, y compris les documents et les empreintes de mots de passe. Elle est compressée puis chiffrée en AES-256-GCM à partir du mot de passe DG. Garder ce mot de passe confidentiel et séparément de l'archive.

Pour déchiffrer l'archive sur un ordinateur avec Node.js et PowerShell :

    $env:MULPS_BACKUP_PASSWORD = Read-Host "Mot de passe DG utilisé pour la sauvegarde"
    node scripts/decrypt-backup.js .\mulps-backup.enc .\mulps-backup.json
    Remove-Item Env:MULPS_BACKUP_PASSWORD

Le script vérifie l'authenticité de l'archive avant d'écrire le fichier JSON. Cette opération extrait les données ; elle ne restaure pas automatiquement une base PostgreSQL.

## Continuité de service

La base PostgreSQL Render est actuellement sur l'offre gratuite, indiquée comme expirant le **9 janvier 2027**. Une sauvegarde manuelle chiffrée est disponible dans l'administration, mais aucune sauvegarde automatique hors site n'est configurée. Prévoir avant cette date une offre/base durable avec sauvegardes adaptées ou un stockage externe sécurisé.

## Déploiement

Application Node.js (Node 20+), démarrage avec npm start. Les variables sensibles sont configurées dans l'environnement Render et ne doivent jamais être ajoutées au dépôt.
