# HSE 360 sur REHAB

Application hebdomadaire installable à `https://delondrendiaye-crypto.github.io/REHAB/hse360/`.
Le dépôt public ne contient aucune donnée HSE réelle ni aucun mot de passe. Les quatre sections sont initialement vides.

## Activation du cloud privé Supabase
1. Créer ou sélectionner un projet Supabase sous votre compte. Vérifier les conditions de l'organisation et les éventuels coûts avant création.
2. Dans SQL Editor, exécuter `setup.sql` (migration idempotente). Vérifier que les tables/fonctions sont accessibles via Data API, uniquement aux rôles autorisés. Policies RLS isolent les données par identifiant Auth.
3. Créer/inviter le compte utilisateur HSE dans Authentication > Users (désactiver les inscriptions publiques si usage interne). Utiliser une adresse et un mot de passe propres au compte HSE.
4. Dans HSE 360 → Compte / Cloud, entrer l'URL du projet et sa clé **publishable** ou legacy **anon**, jamais la clé secrète/service_role. Se connecter. On peut aussi renseigner `cloud-config.js` uniquement avec URL et clé publique pour préconfigurer tous les appareils.
5. Sur chaque appareil, se connecter au même compte HSE. Les données locales de l'ancienne application doivent être exportées en JSON puis restaurées dans le compte HSE, après vérification.
6. Vérifier avec deux appareils. L'application pousse les changements et récupère les modifications toutes les 15 secondes pendant l'ouverture. Si le réseau est absent, la copie locale est conservée ; les conflits sur le même rapport ou la même action demandent un choix explicite.

**Mise en garde :** le service cloud n'est pas actif tant que ces étapes ne sont pas réalisées. L'HTML autonome téléchargé reste uniquement local. Le QR code et la PWA n'exigent pas ChatGPT. L'alerte calendrier disponible dans Installer doit être importée et activée dans le calendrier de l'appareil. Éviter toute donnée médicale nominative et respecter les règles internes de sécurité.

## Enregistrer et retrouver les rapports (version 4.2)
- Sélectionner la semaine et une section. Le bouton « Enregistrer le rapport » conserve les données sur l’appareil et les inclut dans le bilan ; choisir la couverture partielle ou complète. « Enregistrer le brouillon » conserve une saisie non consolidée.
- Dans « Rapports enregistrés », filtrer par section et statut, ouvrir/modifier un rapport ou télécharger son texte. Un rapport par section et par semaine est conservé ; une nouvelle sauvegarde met à jour ce rapport.
- Créer régulièrement une sauvegarde complète JSON et, en cas d’erreur du stockage local, télécharger la sauvegarde de secours proposée (elle comprend la tentative d’enregistrement). Ne pas fermer l’application avant d’avoir sauvegardé. Le cloud reste indépendant et doit être configuré pour la synchronisation entre appareils.

## Version 5.0 — activités variables et rapport par section
- Les quatre sections Environment, ERT, Safety et Clinic sont fixes ; les activités sont libres et propres à chaque semaine. Ajouter/supprimer les lignes ou coller plusieurs activités (une par ligne). Une nouvelle semaine commence sans activité prédéfinie.
- Les neuf Leading Indicators et les absences standard restent facultatifs ; une valeur vide signifie non renseignée, zéro est déclaré explicitement. Les indicateurs libres acceptent un nom, une valeur numérique facultative et une unité. Ils ne sont pas ajoutés aux cumuls communs.
- Utiliser Aperçu pour vérifier les données avant enregistrement ; consulter la fiche complète dans le tableau de bord et dans les archives. Les TXT et PDF incluent les rapports des quatre sections, le CSV inclut aussi la colonne Unit. Les brouillons restent hors consolidation. Les sauvegardes V2 et les anciens rapports restent compatibles.

## Version 5.1 — import WhatsApp
- Depuis le tableau de bord ou une section, choisir Importer WhatsApp, coller un seul message complet, cliquer Analyser et générer le rapport. Vérifier la section/dates, les activités et valeurs détectées, puis Préremplir le rapport HSE et enregistrer.
- L’analyse est locale : aucune donnée du message n’est envoyée à un service d’analyse externe. Les valeurs non mentionnées restent non renseignées, les zéros explicites sont conservés. Les lignes non classées sont conservées en Observations pour vérification. Le calendrier cible la semaine du message ; les dates ambiguës doivent être choisies.
- Mode Ajouter/actualiser : activités uniques, valeurs mentionnées actualisées sans addition. Mode Remplacer : préremplit à neuf. Mode Cumuler : seules les valeurs de Leading Indicators et absences sont additionnées pour une journée distincte, après confirmation lorsque des données existent déjà. Les dates WhatsApp enregistrées bloquent le double cumul du même jour. JAZI/JAZD et autres indicateurs propres aux sections ne sont pas additionnés automatiquement. Les rapports importés restent partiels tant que l’utilisateur ne valide pas leur couverture hebdomadaire.
- L’import ne publie ni n’enregistre automatiquement : contrôler le formulaire, puis Enregistrer le rapport ou Enregistrer le brouillon.
