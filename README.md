# ⚡ Prix Choc Toufik & Hamza — E-Commerce Premium

> Site e-commerce moderne et haut de gamme pour un magasin de mode masculine situé à **Béni Saf, Algérie**.

---

## 🎯 Objectif

Créer une expérience d'achat en ligne premium qui donne une impression luxueuse et augmente les ventes via WhatsApp.

---

## ✅ Fonctionnalités Implémentées

### 🛒 Système de Panier Complet
- **Ajout au panier** depuis chaque carte produit et depuis la modal produit
- **Sélection de taille** obligatoire avant ajout au panier
- **Modification de quantité** (+/-) dans le panier
- **Suppression** d'articles individuels
- **Persistance localStorage** — le panier survit au rechargement de page
- **Sidebar panier** animée (slide-in depuis la droite)
- **Compteur panier** animé dans la navbar
- **Calcul automatique** des totaux et frais de livraison
- **Livraison gratuite** au-delà de 5 000 DA (avec indicateur de progression)

### 📋 Formulaire de Commande (Checkout)
- **Page checkout plein écran** avec formulaire et récapitulatif
- **Champs obligatoires** : Nom, Prénom, Téléphone
- **58 Wilayas d'Algérie** avec sélection dynamique
- **Communes** qui se mettent à jour automatiquement selon la wilaya sélectionnée
- **Adresse détaillée** et note optionnelle
- **Récapitulatif visuel** : chaque produit affiché avec sa photo, taille, quantité et prix
- **Envoi via WhatsApp** : message formaté complet avec tous les détails
- **Sauvegarde API** : chaque commande est enregistrée dans la Table API

### 🎨 Design Premium
- **Thème Dark + Luxe** : palette noir, blanc et or
- **Glassmorphism** : cartes et éléments avec effet verre flou
- **Effet 3D Tilt** : les cartes produits bougent avec la souris (Vanilla JS)
- **Custom Cursor** : curseur personnalisé doré sur desktop
- **Toast Notifications** : alertes animées (ajout panier, erreurs, succès)

### ✨ Animations Avancées
- **GSAP + ScrollTrigger** : animations au scroll
- **Loader animé** : écran de chargement premium avec barre + compteur
- **Parallax** : effet parallax sur la section hero
- **Hover 3D** : cartes avec rotation 3D + effet glare
- **Boutons animés** : transitions fluides, bounce sur le panier
- **Fade-in au scroll** : apparition progressive des sections
- **Particles** : particules dorées dans le hero

### 🧭 Navigation
- **Navbar sticky** avec glassmorphism + auto-hide au scroll
- **Active link tracking** automatique
- **Menu mobile** fullscreen avec animations séquentielles
- **Barre de recherche** intégrée

### 🛍️ Produits
- **16 produits** répartis en 3 catégories
- **Catégories** : Chaussures Homme, Vêtements Homme, Accessoires
- **Filtrage dynamique** avec animation
- **Pagination** progressive
- **Sliders** Populaires et Nouveautés (autoplay + swipe)
- **Modal produit** : détails, sélection taille, ajout panier, WhatsApp

### 📱 Responsive
- **Mobile-first** : optimisé pour smartphones
- **Sidebar panier** plein écran sur mobile
- **Checkout** adaptatif (1 colonne sur mobile)

---

## 📂 Structure du Projet

```
index.html                → Page principale
css/
  └── style.css           → Styles (dark, glassmorphism, 3D, cart, checkout, responsive)
js/
  ├── app.js              → Application principale (panier, checkout, produits, animations)
  └── wilayas.js          → Base de données 58 wilayas + communes d'Algérie
README.md                 → Documentation
```

---

## 🔗 Points d'Entrée

| URI | Description |
|-----|-------------|
| `index.html` | Page principale du site |
| `index.html#home` | Section Hero |
| `index.html#populaires` | Produits populaires (slider) |
| `index.html#categories` | Catégories (3 cartes) |
| `index.html#produits` | Grille complète avec filtres |
| `index.html#nouveautes` | Nouveautés (slider) |
| `index.html#contact` | Contact & infos |

---

## 📊 Modèles de Données

### Table `products`
| Champ | Type | Description |
|-------|------|-------------|
| id | text | Identifiant unique |
| name | text | Nom du produit |
| price | number | Prix en DA |
| old_price | number | Ancien prix (si promo) |
| category | text | chaussures / vetements / accessoires |
| image | text | URL de l'image |
| sizes | text | Tailles (séparées par virgules) |
| description | text | Description |
| is_new | bool | Nouveau |
| is_popular | bool | Populaire |
| is_promo | bool | En promotion |

### Table `orders`
| Champ | Type | Description |
|-------|------|-------------|
| id | text | Identifiant unique |
| client_name | text | Prénom + Nom |
| client_phone | text | Téléphone |
| product_name | text | Produits commandés |
| size | text | Tailles choisies |
| note | text | Wilaya, commune, adresse, note |
| status | text | new / confirmed / shipped / delivered |

---

## 🛒 Flux de Commande

1. **Parcours produits** → L'utilisateur explore les produits par catégorie/slider/recherche
2. **Ajout au panier** → Clic sur "Ajouter" (sélection taille si nécessaire)
3. **Panier sidebar** → Vérification des articles, modification quantités
4. **Checkout** → Formulaire avec nom, prénom, téléphone, wilaya, commune
5. **Récapitulatif** → Visualisation des produits avec photos et prix total
6. **Envoi WhatsApp** → Message complet formaté envoyé automatiquement
7. **Sauvegarde** → Commande enregistrée dans la Table API

---

## ⚙️ Technologies

- **HTML5** sémantique
- **CSS3** avancé (Grid, Flexbox, Glassmorphism, Custom Properties)
- **JavaScript** ES6+ (modules, async/await, IntersectionObserver, localStorage)
- **GSAP 3.12** + ScrollTrigger
- **3D Tilt** Vanilla JS
- **Font Awesome 6** + **Google Fonts**
- **RESTful Table API** (persistance)

---

## 🔮 Prochaines Étapes

1. Remplacer le numéro WhatsApp (`213000000000`) par le vrai numéro
2. Ajouter de vraies photos produits
3. Configurer les liens réseaux sociaux
4. Page admin pour gérer les produits
5. Système de favoris / wishlist
6. Avis clients + témoignages
7. PWA pour installation mobile

---

*Fait avec ♥ à Béni Saf — © 2026*
