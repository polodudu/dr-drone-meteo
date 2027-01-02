# Dr. Drone Météo

Application web mobile (iPhone et Android) : météo de vol à la minute (d'hier à 7 jours à l'avance), planning de chantiers, inventaire de produits, carnet de vol par drone et carte des restrictions drones en France. Une seule page HTML/CSS/JavaScript, sans serveur ni clé d'API.

## Fichiers

- `index.html` : toute l'application
- `fonts/` : polices Gabarito et DM Sans (licence libre OFL)
- `produits/` : photos détourées des produits de l'inventaire
- `contacts/` : logos des entreprises de l'onglet Contacts
- `drones/` : photos détourées des deux drones
- `pdf/` : bibliothèque jsPDF (licence MIT), polices et logo du compte rendu
- `vehicule/` : photo détourée du fourgon
- `logo.png` : logo affiché en haut de l'appli
- `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable.png` : icônes d'écran d'accueil
- `manifest.webmanifest` : nom, couleurs et icônes pour l'installation
- `.nojekyll` : demande à GitHub Pages de publier les fichiers tels quels

## Mise en ligne

GitHub Pages, branche `main`, dossier `/` (racine). Chaque modification envoyée sur `main` met l'appli à jour.

## Sources

| Donnée | Source |
|---|---|
| Vent à 10 m, température, pluie, nuages, brouillard | MET Norway (CC BY 4.0) |
| Rafales, visibilité, heures passées | DWD via Bright Sky, station la plus proche |
| Vent et rafales à la hauteur choisie (5 à 150 m) | Estimés depuis les valeurs à 10 m |
| Indice Kp | NOAA SWPC |
| Carte, zones, recherche de lieux | IGN Géoplateforme, DGAC |
| Lever, coucher du soleil | Calculé dans l'appli |

Les noms des sources affichés dans Réglages doivent rester visibles : c'est une condition des licences.

## Limites

Les prévisions sont horaires, puis toutes les 6 heures au-delà de 2 à 3 jours. L'indice Kp est prévu environ 3 jours à l'avance. Le planning et les carnets de vol sont enregistrés seulement sur le téléphone ; Réglages permet d'en envoyer une copie à une personne qui a l'appli ; les minutes sont interpolées. Les NOTAM et autres restrictions temporaires ne sont pas affichés. Aide à la décision uniquement.
