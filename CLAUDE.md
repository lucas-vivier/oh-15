# CLAUDE.md - Instructions pour Oh 15% !

## Philosophie
Ce projet doit rester SIMPLE. Privilégier toujours la solution la plus directe.

## Règles de développement

### Code
- Pas de sur-ingénierie : une fonction = une tâche
- Pas de classes abstraites inutiles
- Commentaires uniquement si le code n'est pas évident
- Docstrings simples (une ligne) sauf fonctions complexes
- Noms de variables explicites en anglais

### Frontend
- Vanilla JS uniquement (pas de React, Vue, etc.)
- CSS simple, pas de framework (pas de Tailwind, Bootstrap)
- Mobile-first : tester sur petit écran d'abord
- Animations CSS simples (transitions), pas de librairies

### Backend
- FastAPI avec le minimum de routes nécessaires
- État du jeu en mémoire (dict Python), pas de base de données
- Une partie = un code de 4 lettres

### Fichiers
- Éviter de multiplier les fichiers inutilement
- Tout le JS dans un seul fichier app.js
- Tout le CSS dans un seul fichier style.css

### Données
- Géographie : countries.json, histoire : events.json, pourcentages : percentages.json (source et année obligatoires)
- Utiliser les emoji drapeaux (ex: 🇫🇷) plutôt que des images

### UX
- Maximum 2 clics pour toute action
- Textes courts sur les boutons
- Feedback visuel immédiat (couleurs, animations légères)
- Modales seulement pour la question finale, la fin de partie, l'invitation et les règles

### Ce qu'on NE fait PAS dans le MVP
- Pas de compte utilisateur
- Pas de sauvegarde de parties
- Pas de sons
- Pas de scores/classements
- Pas de paramètres personnalisables

## Commandes utiles
```bash
# Installation
pip install -r requirements.txt

# Lancement
uvicorn main:app --reload --host 0.0.0.0

# Test
ouvrir http://localhost:8000
```

## Structure
```
oh-15/
├── main.py           # App FastAPI + routes
├── game.py           # Logique du jeu
├── countries.json    # Données pays
├── events.json       # Événements historiques
├── percentages.json  # Pourcentages sourcés
├── static/
│   ├── style.css
│   └── app.js
├── templates/
│   └── index.html
├── requirements.txt
└── CLAUDE.md
```
