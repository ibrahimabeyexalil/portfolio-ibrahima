# REGLES_DESIGN.md

> Lire ce fichier AVANT toute génération d'interface. Chaque valeur ci-dessous est une règle, pas une suggestion.

## 1. Identité et ambiance
- Nom du portfolio : Ibrahima Beye | Référent digital
- Public visé : recruteurs, clients et partenaires qui cherchent un référent digital fiable
- 3 mots qui décrivent l'ambiance : professionnel, clair, moderne
- Inspirations (3 sites que j'aime et pourquoi) :
  - stripe.com : hiérarchie très lisible, beaucoup d'espace blanc
  - linear.app : sobriété, typographie nette, animations discrètes
  - vercel.com : contraste fort, navigation simple
- Ce que je ne veux surtout pas : page trop chargée, couleurs criardes, plus de 2 familles de bleu, animations qui distraient

## 2. Couleurs (codes hexadécimaux)
- Couleur principale (issue du logo) : #0C4A8E
- Couleur secondaire (issue du logo) : #97C5E1
- Couleur d'accent (boutons, liens) : #0C4A8E ; survol : #093A70 ; clic : #072C55
- Fond clair : #FFFFFF ; fond de section alternée : #F1F7FB
- Fond sombre (mode sombre, bonus) : #0A1628 ; surface sombre : #12233D
- Texte principal : #0F172A ; texte secondaire : #475569
- Texte sur fond sombre : #F8FAFC
- Couleurs d'état : succès #15803D ; erreur #B91C1C ; avertissement #B45309
- Règle de contraste : le texte doit rester lisible sur chaque fond (ratio minimum 4,5:1).
  - #0C4A8E sur blanc : très lisible (environ 8,8:1)
  - #0C4A8E sur #97C5E1 : acceptable (environ 4,8:1)
  - #97C5E1 sur blanc : INTERDIT pour du texte (environ 1,8:1). Usage réservé aux fonds, bordures et décorations.

## 3. Typographie
- Police des titres : Plus Jakarta Sans (Google Fonts, via next/font)
- Police du texte : Inter (Google Fonts, via next/font)
- Tailles : titre 1 = 48 px (mobile 36) ; titre 2 = 36 px (mobile 28) ; titre 3 = 24 px ; texte = 16 px ; petit texte = 14 px
- Graisses autorisées : 400, 500, 600, 700 (aucune autre)
- Hauteur de ligne : 1,6 pour le texte, 1,2 pour les titres. Longueur maximale d'une ligne : 70 caractères.

## 4. Espacements et grille
- Unité d'espacement de base : 8 px (tous les espacements sont des multiples de 8)
- Largeur maximale du contenu : 1200 px, centré
- Marges latérales : 16 px mobile, 32 px tablette, 48 px ordinateur. Espace entre sections : 96 px (mobile 64 px).
- Grille : 4 colonnes sur mobile, 8 sur tablette, 12 sur ordinateur
- Points de rupture : 640 px, 768 px, 1024 px, 1280 px (valeurs par défaut de Tailwind). Conception mobile d'abord.

## 5. Composants
- Boutons :
  - principal : fond #0C4A8E, texte blanc, coins arrondis 8 px, hauteur 44 px minimum
  - secondaire : bordure 2 px #0C4A8E, fond transparent, texte #0C4A8E
  - texte : lien souligné au survol
  - états : survol plus foncé, focus visible avec contour 2 px #97C5E1 décalé de 2 px, désactivé à 50 % d'opacité sans effet au clic
- Cartes de projet : fond blanc, bordure 1 px #E2E8F0, coins arrondis 12 px, ombre légère au survol uniquement, image en haut, titre, description courte, étiquettes de technologies, deux liens (démo et code)
- Formulaires : champs de 44 px de haut, étiquette toujours visible au-dessus du champ, message d'erreur en #B91C1C sous le champ, sans aucun détail technique
- Navigation : fixe en haut, fond blanc, trait fin en bas. Sur mobile : menu hamburger qui ouvre un panneau plein écran.
- Pied de page : fond #0C4A8E, texte blanc, liens sociaux, e-mail, mention de droits

## 6. Images et icônes
- Style des images : photos nettes et lumineuses, portrait recadré en cercle ou en carré arrondi. Pas d'effet ni de filtre.
- Rapport largeur/hauteur des images de projet : 16/9
- Bibliothèque d'icônes unique : lucide-react (aucune autre)
- Textes alternatifs obligatoires sur toute image informative

## 7. Animations et interactions
- Animations autorisées : apparition en fondu avec léger glissement vertical (8 px), changement de couleur au survol
- Durée maximale : 300 ms
- Exception validée pour la Hero : flottement discret du portrait (4 px, cycle lent), suivi du pointeur limité à 4 px et curseur décoratif uniquement sur ordinateur.
- Les animations continues et le curseur décoratif sont désactivés sur les écrans tactiles et lorsque `prefers-reduced-motion` est activé.
- Respect de la préférence « réduire les animations » (prefers-reduced-motion) : toutes les animations sont alors désactivées

## 8. Accessibilité et performance
- Contraste minimal à respecter : 4,5:1 pour le texte normal, 3:1 pour les grands titres et éléments d'interface
- Navigation au clavier complète, focus visible partout, lien « aller au contenu » en début de page
- Poids maximal d'une image : 300 Ko (formats JPG, PNG ou WebP)
- Score Lighthouse minimal visé : 90 en accessibilité, bonnes pratiques et SEO ; 85 en performance

## 9. Ton éditorial
- Langue(s) du site : français (anglais en bonus)
- Ton des textes : professionnel mais chaleureux, phrases courtes
- Personne utilisée : « je »

## 10. Interdits
L'IA n'a PAS le droit de :
- ajouter une couleur hors de cette palette
- utiliser une autre police que Plus Jakarta Sans et Inter
- utiliser une autre bibliothèque d'icônes que lucide-react
- coder une couleur, une police ou un texte en dur : tout doit venir de la configuration Tailwind ou de la base de données
- créer un composant qui ne respecte pas les sections 2 à 8
- utiliser #97C5E1 comme couleur de texte sur fond clair
- ajouter des animations de plus de 300 ms, hors exception validée pour le flottement discret du portrait de la Hero
- modifier un module autre que celui demandé
