# Oh 15% !

A bluffing card game for two or three teams. Sort countries by population, area, latitude... historical events by date, or surprising percentages from every field, and call the bluff when the others get it wrong. In French and English.

The full rules are in [rules_en.md](rules_en.md).

## Installation

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

## Running the Game

```bash
.venv/bin/uvicorn main:app --host 0.0.0.0
```

Then open http://localhost:8000

**On several phones:** choose "One phone per team". The game shows the address to open on the other phones and a 4-letter code. On the online site, any internet connection works. When the game runs on your computer, all the phones must be on the same Wi-Fi as it. If the page does not open, check that the computer's firewall accepts incoming connections.

## Data Generation

To regenerate country data from REST Countries API and World Bank API:

```bash
pip install requests
python generate_countries.py
```

This creates `countries.json` with about 160 countries (those with complete data) containing name, capital, flag emoji, and the configured categories.

Configure categories in `categories_config.json`.

## Project Structure

```
oh-15/
├── main.py              # FastAPI app and routes
├── game.py              # Game logic
├── countries.json       # Country data
├── events.json          # Historical events
├── percentages.json     # Percentages, each with its source
├── generate_countries.py # Script to generate country data
├── static/
│   ├── style.css
│   └── app.js
├── templates/
│   └── index.html
└── requirements.txt
```

## Tech Stack

- **Backend:** FastAPI (Python)
- **Frontend:** Vanilla JS, CSS
- **Data:** REST Countries API, World Bank API

## Data Sources

- Country information: [REST Countries API](https://restcountries.com/)
- Statistics: World Bank, latest year available for each country
- Historical events: Wikipedia
- Percentages: the source and its link are stored with each card in `percentages.json`. Shares change over time: each card shows its year
