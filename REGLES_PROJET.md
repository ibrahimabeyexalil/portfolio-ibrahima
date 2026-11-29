# REGLES_PROJET.md

> Lire ce fichier ET REGLES_DESIGN.md avant toute génération de code. Un prompt = une tâche.

## 1. Stack technique
- Framework : Next.js (App Router) + TypeScript (mode strict)
- Style : Tailwind CSS, configuré à partir de REGLES_DESIGN.md
- Composants : shadcn/ui, icônes lucide-react uniquement
- Base de données, authentification et fichiers : Supabase (PostgreSQL, Auth, Storage)
- Versionnement : Git + GitHub. Hébergement : Vercel.
- Validation des saisies : zod (côté client ET côté serveur)
- Polices : next/font (Plus Jakarta Sans et Inter)

## 2. Structure des dossiers
```
/
├── REGLES_DESIGN.md
├── REGLES_PROJET.md
├── README.md
├── .env.local            (jamais commité)
├── .env.example          (noms des variables, sans valeurs)
├── supabase/
│   └── schema.sql        (tables + RLS, documenté)
├── middleware.ts         (protège /admin)
└── src/
    ├── app/
    │   ├── (public)/     (accueil, projets/[slug], 404)
    │   ├── admin/        (login + modules)
    │   └── api/          (routes serveur, ex. contact)
    ├── components/
    │   ├── ui/           (shadcn)
    │   ├── public/       (Hero, APropos, Competences, ...)
    │   └── admin/        (formulaires, tableaux)
    ├── lib/
    │   ├── supabase/     (client navigateur, client serveur)
    │   ├── validations/  (schémas zod)
    │   └── utils.ts
    └── types/            (types TypeScript des tables)
```

## 3. Conventions de code
- Fichiers et dossiers : kebab-case (ex. `projet-card.tsx`)
- Composants React : PascalCase ; variables et fonctions : camelCase
- Un composant par fichier, une responsabilité par composant
- Noms de tables et de colonnes en français sans accent, snake_case (ex. `liens_sociaux`)
- Commentaires en français, courts, utiles
- Pas de `any` en TypeScript
- Messages de commit en français, à l'impératif : `ajoute le module compétences`

## 4. Règles de sécurité
- AUCUN secret dans le code, dans un prompt ou sur GitHub. Tout passe par les variables d'environnement.
- `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` sont publiques. `SUPABASE_SERVICE_ROLE_KEY` reste côté serveur uniquement et ne porte JAMAIS le préfixe `NEXT_PUBLIC_`.
- RLS activée sur TOUTES les tables :
  - lecture publique du contenu publié uniquement
  - écriture réservée à l'administrateur authentifié
  - table `messages` : insertion publique via route serveur, lecture et suppression réservées à l'admin
- Un seul compte administrateur, créé à la main dans Supabase Auth. Aucune inscription publique.
- /admin protégé à deux niveaux : `middleware.ts` ET vérification de la session dans chaque action serveur.
- Validation zod côté client et côté serveur pour tout formulaire
- Envoi d'images : types JPG, PNG, WebP uniquement, 2 Mo maximum, nom de fichier régénéré
- Formulaire de contact : champ piège anti-spam (honeypot) et limite d'envois par adresse IP
- Messages d'erreur génériques pour le visiteur : aucun détail technique, aucune trace d'erreur exposée
- Le texte saisi est toujours affiché échappé (jamais de HTML brut venant de la base)

## 5. Règles de gestion du contenu
- Seul l'administrateur connecté peut créer, modifier ou supprimer du contenu.
- Le public ne lit que ce qui est publié. Un projet masqué n'apparaît jamais sur le site public.
- Toute suppression demande une confirmation.
- Tout contenu visible sur le site vient de la base de données et doit être modifiable depuis /admin, sans toucher au code.
- Champs obligatoires validés côté formulaire et côté serveur
- Chaque module admin affiche un message de succès ou d'erreur

### Tables
`profil`, `competences`, `projets`, `experiences`, `liens_sociaux`, `messages`, `apparence`, `seo`

Adaptation de la table `projets` (projets de design et de produit) :
- `titre`, `slug`, `description_courte`, `description_longue`
- `mon_role` (ex. « Designer UI », à écrire avec exactitude)
- `annee`, `categorie` (UX/UI, Produit digital, ...)
- `images` (liste d'URL Supabase Storage), `technologies` (outils utilisés, ex. Figma)
- `lien_demo` (prototype Figma ou site), `lien_code` (facultatif)
- `publie` (booléen), `ordre`

## 6. Interdits
- Ne jamais modifier un module autre que celui demandé
- Ne jamais supprimer un fichier ou des données sans confirmation
- Ne jamais afficher, écrire ou deviner une clé secrète
- Ne jamais contourner REGLES_DESIGN.md (couleur, police, composant)
- Ne jamais ajouter une dépendance sans me la signaler et la justifier
- Ne jamais désactiver la RLS, même « pour tester »
- Ne jamais coder du contenu en dur dans les pages publiques une fois la base branchée
