# EcoMine AI — Préparation du backend Supabase

Ce dossier contient le schéma SQL de départ pour préparer une base centrale multi-utilisateurs.

## Ce que le schéma prépare
- Organisations et rattachement des utilisateurs.
- Rôles : admin, environment, hse, supervisor, viewer.
- Sites et coordonnées de référence.
- Registres typés : incident faunique, biodiversité, réhabilitation, land clearance, bushfire et PTA.
- Données métier extensibles au format JSONB.
- Contrôle d'accès par organisation avec Row Level Security.
- Journal d'audit des créations, modifications et suppressions.

## Mise en service (pas encore activée)
1. Créer un projet Supabase.
2. Exécuter `supabase_schema.sql` dans le SQL Editor.
3. Créer l'organisation et le premier compte administrateur depuis un environnement de confiance (SQL Editor ou fonction serveur protégée).
4. Configurer l'URL du projet et la clé publique anon dans l'application.
5. Développer l'écran de connexion et la synchronisation; migrer ensuite les données locales après sauvegarde.

**Sécurité :** ne jamais intégrer une clé `service_role` dans les fichiers HTML, JavaScript côté navigateur ou dans un dépôt public. La clé publique anon peut être utilisée côté client uniquement avec les politiques RLS correctement activées. Ce schéma est une fondation à auditer et tester avant des données opérationnelles réelles; il ne constitue pas à lui seul un service backend déployé.

## Interface Cloud & Security
La page `../cloud.html` accepte une URL officielle Supabase et une clé publique, authentifie un compte existant et affiche ses rattachements visibles. Les paramètres et le jeton restent en mémoire. Aucune migration ou synchronisation n'est implémentée. Tester le SQL et les politiques RLS sur un projet de test avant utilisation réelle.
