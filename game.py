"""Game logic for Oh 15% ! (geography, history and percentages themes)."""
import json
import random
import time
import unicodedata
from pathlib import Path

COUNTRIES_FILE = Path(__file__).parent / "countries.json"

DEFAULT_CATEGORIES = [
    {"id": "population", "label": "Population"},
    {"id": "area", "label": "Superficie (km²)"},
    {"id": "gdp", "label": "PIB ($)"},
]

DEFAULT_CATEGORY_SETS = [
    {
        "id": "basic",
        "label": "Basique",
        "categories": ["population", "area", "north_south", "east_west"]
    },
    {
        "id": "economics",
        "label": "Economie",
        "categories": [
            "population",
            "area",
            "north_south",
            "east_west",
            "gdp",
            "inflation",
            "internet_users",
            "electricity_access",
            "unemployment"
        ]
    },
    {
        "id": "energy",
        "label": "Energie",
        "categories": [
            "population",
            "area",
            "north_south",
            "east_west",
            "energy_use_per_capita",
            "renewable_electricity",
            "electricity_from_hydro",
            "electricity_from_nuclear",
            "electricity_from_gas",
            "electricity_from_oil",
            "electricity_from_coal"
        ]
    },
    {
        "id": "fun",
        "label": "Advanced",
        "categories": [
            "population",
            "area",
            "north_south",
            "east_west",
            "tourism_arrivals",
            "forest_area",
            "urban_population",
            "air_pollution",
            "alcohol_consumption",
            "fertility_rate"
        ]
    }
]

EVENTS_FILE = Path(__file__).parent / "events.json"
PERCENTAGES_FILE = Path(__file__).parent / "percentages.json"
CONFIG_FILE = Path(__file__).parent / "categories_config.json"

SUPPORTED_LANGUAGES = {"fr", "en"}
DEFAULT_LANGUAGE = "fr"
PRESENCE_TIMEOUT_SECONDS = 6

# Levels: 1 easy, 2 medium, 3 hard. Each level adds cards to the previous one.
ANSWER_TOLERANCE = {
    "history": {1: 20, 2: 10, 3: 5},
    "percentages": {1: 15, 2: 10, 3: 5},
}
# Two statistics less than a point apart may be placed in either order
PERCENTAGE_MARGIN = 1
EASY_COUNTRIES = set(
    "FR DE IT ES PT GB IE BE NL CH AT PL GR SE NO DK FI IS RU UA TR RO HU CZ US CA MX BR AR CL PE CO "
    "CN JP KR IN ID TH VN PK AU NZ EG MA DZ TN SN NG KE ZA MG CD ET CM CI SA IR IQ IL".split()
)
MEDIUM_COUNTRIES = set(
    "BG HR RS SK SI LT LV EE BY LU AL BA MK ME MD CY MT VE EC BO PY UY PA CR GT HN NI SV DO HT JM "
    "PH MY SG MM KH LA BD LK NP MN KZ UZ SY LB JO AE QA KW OM YE LY SD NE BF GH TG BJ "
    "GA CG AO MZ ZW ZM TZ UG RW NA BW TD".split()
)
CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ"

# History periods: "all_periods" mixes every event
PERIOD_LABELS = {
    "all_periods": {"fr": "Toutes les époques", "en": "All periods"},
    "moyen_age": {"fr": "Moyen Âge", "en": "Middle Ages"},
    "renaissance": {"fr": "Renaissance", "en": "Renaissance"},
    "xviiie": {"fr": "XVIIIe siècle", "en": "18th century"},
    "xixe": {"fr": "XIXe siècle", "en": "19th century"},
    "xxe": {"fr": "XXe siècle", "en": "20th century"},
}

PERCENTAGE_LABELS = {
    "mix": {"fr": "Pourcentages", "en": "Percentages"},
    "planet": {"fr": "Planète", "en": "Planet"},
    "body": {"fr": "Corps et santé", "en": "Body and health"},
    "society": {"fr": "Société", "en": "Society"},
    "economy": {"fr": "Économie", "en": "Economy"},
    "daily": {"fr": "Quotidien", "en": "Everyday life"},
}

CATEGORY_LABELS_EN = {
    "population": "Population",
    "area": "Area (km2)",
    "gdp": "GDP ($)",
    "life_expectancy": "Life expectancy (years)",
    "mobile_subscriptions": "Mobile subscriptions (per 100)",
    "population_density": "Density (people/km2)",
    "inflation": "Annual inflation (%)",
    "internet_users": "Internet users (%)",
    "electricity_access": "Electricity access (%)",
    "unemployment": "Unemployment (%)",
    "north_south": "North/South (latitude)",
    "east_west": "East/West (longitude)",
    "tourism_arrivals": "Tourism arrivals",
    "forest_area": "Forest area (%)",
    "urban_population": "Urban population (%)",
    "air_pollution": "Air pollution (PM2.5)",
    "renewable_electricity": "Renewable electricity (%)",
    "electricity_from_hydro": "Hydroelectricity (%)",
    "electricity_from_nuclear": "Nuclear electricity (%)",
    "electricity_from_gas": "Gas electricity (%)",
    "electricity_from_oil": "Oil electricity (%)",
    "electricity_from_coal": "Coal electricity (%)",
    "energy_use_per_capita": "Energy use (kg oil eq/capita)",
    "alcohol_consumption": "Alcohol consumption (L/capita)",
    "fertility_rate": "Fertility rate (births per woman)"
}

TRANSLATIONS = {
    "fr": {
        "reveal_cards": "Touchez les cartes pour les révéler",
        "new_category": "Nouvelle catégorie : {label}.",
        "bluff_correct": "Tout était en ordre ! L'équipe {player} pioche 2 cartes.",
        "bluff_wrong": "Bien vu, l'ordre était faux ! L'équipe {player} pioche 2 cartes.",
        "order_wrong": "Mauvais ordre ! L'équipe {player} pioche 2 cartes.",
        "capital_correct": "{capital}, c'est la bonne capitale !",
        "capital_incorrect": "Réponse : « {answer} ». La capitale est {capital}.",
        "capital_accepted": "Réponse acceptée !",
        "capital_refused": "La capitale était {capital}. L'équipe {player} pioche 2 cartes.",
        "history_correct": "{card} : {value}. Réponse : {answer}, c'est gagné !",
        "history_incorrect": "L'ordre est bon, mais c'était en {value} (réponse : {answer}). L'équipe {player} pioche 2 cartes.",
        "percentages_correct": "{card} : {value} %. Réponse : {answer}, c'est gagné !",
        "percentages_incorrect": "L'ordre est bon, mais c'était {value} % (réponse : {answer}). L'équipe {player} pioche 2 cartes."
    },
    "en": {
        "reveal_cards": "Tap the cards to reveal them",
        "new_category": "New category: {label}.",
        "bluff_correct": "All in order! Team {player} draws 2 cards.",
        "bluff_wrong": "Nice catch, the order was wrong! Team {player} draws 2 cards.",
        "order_wrong": "Wrong order! Team {player} draws 2 cards.",
        "capital_correct": "{capital} is the right capital!",
        "capital_incorrect": "Answer: '{answer}'. The capital is {capital}.",
        "capital_accepted": "Answer accepted!",
        "capital_refused": "The capital was {capital}. Team {player} draws 2 cards.",
        "history_correct": "{card}: {value}. Answer: {answer}, you win!",
        "history_incorrect": "The order is right, but it was in {value} (answer: {answer}). Team {player} draws 2 cards.",
        "percentages_correct": "{card}: {value}%. Answer: {answer}, you win!",
        "percentages_incorrect": "The order is right, but it was {value}% (answer: {answer}). Team {player} draws 2 cards."
    }
}


def load_categories_config(countries):
    if not CONFIG_FILE.exists():
        enabled = [c["id"] for c in DEFAULT_CATEGORIES]
        labels = {c["id"]: c["label"] for c in DEFAULT_CATEGORIES}
        category_sets = DEFAULT_CATEGORY_SETS
    else:
        with open(CONFIG_FILE, encoding="utf-8") as f:
            config = json.load(f)

        categories = config.get("categories", DEFAULT_CATEGORIES)
        enabled = config.get("enabled_categories") or [c["id"] for c in categories]
        labels = {c["id"]: c.get("label", c["id"]) for c in categories if c["id"] in enabled}
        category_sets = config.get("category_sets") or DEFAULT_CATEGORY_SETS

    if countries:
        available = set(countries[0].keys())
        enabled = [cat_id for cat_id in enabled if cat_id in available]
        labels = {cat_id: labels[cat_id] for cat_id in enabled}

        filtered_sets = {}
        for cat_set in category_sets:
            set_id = cat_set.get("id")
            if not set_id:
                continue
            set_categories = [c for c in cat_set.get("categories", []) if c in enabled]
            if not set_categories:
                continue
            filtered_sets[set_id] = {
                "id": set_id,
                "label": cat_set.get("label", set_id),
                "categories": set_categories
            }
        category_sets = filtered_sets
    else:
        category_sets = {s["id"]: s for s in category_sets if s.get("id")}

    return enabled, labels, category_sets

def normalize_language(language):
    if not language:
        return DEFAULT_LANGUAGE
    language = language.lower().strip()
    return language if language in SUPPORTED_LANGUAGES else DEFAULT_LANGUAGE

def get_category_label(category_id, language):
    for theme in THEME_DECKS.values():
        if category_id in theme["labels"]:
            return theme["labels"][category_id][language]
    if language == "en":
        return CATEGORY_LABELS_EN.get(category_id, CATEGORY_LABELS.get(category_id, category_id))
    return CATEGORY_LABELS.get(category_id, category_id)

def translate(key, language, **params):
    bundle = TRANSLATIONS.get(language, TRANSLATIONS[DEFAULT_LANGUAGE])
    template = bundle.get(key, TRANSLATIONS[DEFAULT_LANGUAGE].get(key, key))
    if "category_id" in params and "label" not in params:
        params["label"] = get_category_label(params["category_id"], language)
    if "capital_card" in params:
        card = next(c for c in COUNTRIES if c["name"] == params["capital_card"])
        params["capital"] = card["capital_en"] if language == "en" else card["capital"]
    if "answered_card" in params:
        theme = THEME_DECKS[params["theme"]]
        card = next(c for c in theme["cards"] if c["name"] == params["answered_card"])
        params["card"] = card["name_en"] if language == "en" else card["name"]
        value = str(card[theme["value"]])
        params["value"] = value if language == "en" else value.replace(".", ",")
    return template.format(**params)

def set_message(game_state, key, **params):
    if game_state is None:
        return
    game_state["message_parts"] = [{"key": key, "params": params}]

def append_message(game_state, key, **params):
    if game_state is None:
        return
    if not game_state.get("message_parts"):
        game_state["message_parts"] = []
    game_state["message_parts"].append({"key": key, "params": params})

def clear_message(game_state):
    if game_state is None:
        return
    game_state["message_parts"] = None

def load_countries():
    """Load countries from JSON file."""
    with open(COUNTRIES_FILE, encoding="utf-8") as f:
        return json.load(f)

def load_events():
    """Load historical events from JSON file."""
    with open(EVENTS_FILE, encoding="utf-8") as f:
        return json.load(f)

def load_percentages():
    """Load percentages from JSON file."""
    with open(PERCENTAGES_FILE, encoding="utf-8") as f:
        return json.load(f)

COUNTRIES = load_countries()
EVENTS = load_events()
PERCENTAGES = load_percentages()
CATEGORIES, CATEGORY_LABELS, CATEGORY_SETS = load_categories_config(COUNTRIES)

# Themes where each card has a single value. The first label mixes every group of cards.
THEME_DECKS = {
    "history": {"cards": EVENTS, "labels": PERIOD_LABELS, "group": "period", "value": "year"},
    "percentages": {"cards": PERCENTAGES, "labels": PERCENTAGE_LABELS, "group": "category", "value": "value"},
}

games = {}  # Dict of game_id -> game_state
GAME_LIFETIME_SECONDS = 6 * 3600
TEAM_TIMEOUT_SECONDS = 60
MIN_CARDS_LEFT = 5

def pick_random_category(category_pool=None, exclude=None):
    """Pick a random category from a pool, optionally excluding one."""
    pool = category_pool or CATEGORIES
    if not pool:
        return None
    if exclude and len(pool) > 1:
        candidates = [c for c in pool if c != exclude]
        if candidates:
            return random.choice(candidates)
    return random.choice(pool)

def normalize_text(text):
    """Remove accents and lowercase for comparison."""
    text = text.lower().strip()
    return ''.join(
        c for c in unicodedata.normalize('NFD', text)
        if unicodedata.category(c) != 'Mn'
    )

def levenshtein_distance(s1, s2):
    """Calculate Levenshtein distance between two strings."""
    if len(s1) < len(s2):
        return levenshtein_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)

    previous_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row

    return previous_row[-1]

def capital_names(card):
    """All accepted spellings of a country's capital, normalized."""
    names = [card["capital"], card.get("capital_en"), *card.get("capital_variants", [])]
    return {normalize_text(name) for name in names if name}

def check_capital(answer, card):
    """Check the capital, tolerating small typos but not another country's capital."""
    answer = normalize_text(answer)
    correct = capital_names(card)
    if answer in correct:
        return True
    if any(answer in capital_names(c) for c in COUNTRIES):
        return False
    return any(levenshtein_distance(answer, name) <= (1 if len(name) <= 5 else 2) for name in correct)

def check_number(answer, value, tolerance):
    """Check if a year or a percentage is within the tolerance."""
    try:
        return abs(float(answer.replace("%", "").replace(",", ".").strip()) - value) <= tolerance
    except ValueError:
        return False

def copy_cards(cards):
    """Copy cards so that a game never modifies the shared data."""
    return [dict(card) for card in cards]


def resolve_category_pool(theme, category_set):
    """Categories that can be drawn during the game."""
    if theme in THEME_DECKS:
        labels = THEME_DECKS[theme]["labels"]
        return [category_set if category_set in labels else next(iter(labels))]
    if category_set in CATEGORY_SETS:
        return CATEGORY_SETS[category_set]["categories"]
    return CATEGORIES


def card_level(card):
    """Level of a card: how well known it is."""
    if "level" in card:
        return card["level"]
    if card["iso2"] in EASY_COUNTRIES:
        return 1
    return 2 if card["iso2"] in MEDIUM_COUNTRIES else 3


def available_cards(game_state, needed=1):
    """Cards of the theme and level that are not in a player's hand."""
    if game_state["theme"] in THEME_DECKS:
        theme = THEME_DECKS[game_state["theme"]]
        group = game_state["category"]
        deck = [c for c in theme["cards"] if group in (next(iter(theme["labels"])), c[theme["group"]])]
    else:
        deck = COUNTRIES
    in_hand = {c["name"] for hand in game_state["hands"].values() for c in hand}
    left = [c for c in deck if c["name"] not in in_hand]
    # A single period or category has few easy cards: use harder ones rather than running out
    for level in range(game_state["level"], 4):
        cards = [c for c in left if card_level(c) <= level]
        if len(cards) >= max(needed, MIN_CARDS_LEFT):
            break
    return cards


def card_value(game_state, card):
    """Value used to order a card: the year, the percentage, or the current category."""
    theme = THEME_DECKS.get(game_state["theme"])
    return card[theme["value"] if theme else game_state["category"]]


def is_order_correct(game_state):
    """Check that the board is in ascending order (ties are valid)."""
    margin = PERCENTAGE_MARGIN if game_state["theme"] == "percentages" else 0
    values = [card_value(game_state, c) for c in game_state["board"]]
    return all(max(values[:i + 1]) <= value + margin + 0.0001 for i, value in enumerate(values))


def remove_old_games():
    """Forget the games nobody has opened for a few hours."""
    limit = time.time() - GAME_LIFETIME_SECONDS
    for game_id in [gid for gid, game in games.items() if game["last_seen"] < limit]:
        del games[game_id]


def new_game_id():
    """Short code, easy to type on another phone."""
    while True:
        code = "".join(random.choices(CODE_LETTERS, k=4))
        if code not in games:
            return code


def new_game(cards_per_player=5, language=None, game_id=None, category_set=None, theme="geo", level=1, teams_count=2,
             client_id=None):
    """Start a new game, or restart game_id while keeping its teams."""
    if game_id and game_id not in games:
        return {"error": "No game in progress"}
    if game_id and games[game_id]["phase"] != "game_over":
        # The other phone has already restarted the game
        return get_state(game_id, client_id)

    cards_per_player = max(3, min(cards_per_player, 10))
    teams_count = 3 if teams_count == 3 else 2
    theme = theme if theme in THEME_DECKS else "geo"
    category_pool = resolve_category_pool(theme, category_set)
    previous = games.get(game_id, {})
    if not previous:
        remove_old_games()
        game_id = new_game_id()

    game_state = {
        "game_id": game_id,
        "theme": theme,
        "category": pick_random_category(category_pool),
        "category_pool": category_pool,
        "category_set": category_set if category_set in CATEGORY_SETS or category_set in category_pool else None,
        "cards_per_player": cards_per_player,
        "level": max(1, min(level, 3)),
        "hands": {team: [] for team in range(1, teams_count + 1)},
        "board": [],
        # The last winner plays last, as starting is a small advantage
        "current_player": previous["winner"] % teams_count + 1 if previous else 1,
        # playing, placing, bluff_reveal, bluff_result, final_question, final_validation,
        # final_validation_result, capital_validation, game_over
        "phase": "playing",
        "winner": None,
        "message_parts": None,
        "bluff_caller": None,
        "pending_card": None,  # Card being placed (not yet validated)
        "pending_position": 0,  # Index where card will be inserted (0 = leftmost)
        "final_player": None,
        "final_card": None,
        "final_answer": None,
        "language": normalize_language(language),
        "teams": previous.get("teams") or ({client_id: 1} if client_id else {}),
        "presence": previous.get("presence", {}),
        "last_seen": time.time()
    }

    games[game_id] = game_state
    for team in game_state["hands"]:
        draw_new_cards(game_id, team, cards_per_player)
    place_reference_card(game_state)
    return get_state(game_id, client_id)

def next_team(game_state, team):
    """The team that plays after this one."""
    return team % len(game_state["hands"]) + 1


def previous_team(game_state, team):
    """The team that played before this one."""
    return (team - 2) % len(game_state["hands"]) + 1


def join_team(game_state, client_id, now):
    """Give a phone a free team, or the one of a phone that has been gone for a while."""
    teams = game_state["teams"]
    if len(teams) < len(game_state["hands"]):
        teams[client_id] = len(teams) + 1
        return
    for other, team in teams.items():
        if now - game_state["presence"].get(other, 0) > TEAM_TIMEOUT_SECONDS:
            del teams[other]
            teams[client_id] = team
            return


def get_state(game_id, client_id=None):
    """Get current game state (values are only sent once revealed)."""
    if game_id not in games:
        return None

    game_state = games[game_id]
    language = game_state["language"]
    phase = game_state["phase"]

    # Online: each phone plays one team, in the order they connect
    now = time.time()
    game_state["last_seen"] = now
    teams = game_state["teams"]
    presence = game_state["presence"]
    if client_id:
        presence[client_id] = now
        if client_id not in teams:
            join_team(game_state, client_id, now)
    teams_present = sorted(
        team for cid, team in teams.items() if now - presence.get(cid, 0) <= PRESENCE_TIMEOUT_SECONDS
    )

    show_all = phase in ("bluff_result", "final_validation_result", "capital_validation", "game_over")

    def public_card(card):
        name = card.get("name_en") if language == "en" else card["name"]
        return {
            "id": card["name"],
            "name": name or card["name"],
            "flag": card["flag"] if game_state["theme"] == "geo" else None,
            "scope": card.get("scope_en") if language == "en" else card.get("scope"),
            "is_reference": card.get("is_reference", False),
            "revealed": show_all or card.get("revealed", False)
        }

    def board_card(card):
        result = public_card(card)
        if result["revealed"]:
            result["value"] = card_value(game_state, card)
            # Descriptions and Wikipedia links are only available in French
            if language == "fr":
                result["description"] = card.get("description")
                result["link"] = card.get("wikipedia_url")
            if "source_url" in card:
                result["link"] = card["source_url"]
                result["source"] = card["source"]
        return result

    def hand_card(card):
        return {**public_card(card), "revealed": False}

    parts = game_state["message_parts"] or []
    return {
        "game_id": game_id,
        "theme": game_state["theme"],
        "category": game_state["category"],
        "category_label": get_category_label(game_state["category"], language),
        "category_set": game_state["category_set"],
        "can_change_category": phase == "playing" and len(game_state["board"]) == 1
            and len(game_state["category_pool"]) > 1,
        "cards_per_player": game_state["cards_per_player"],
        "level": game_state["level"],
        "answer_tolerance": ANSWER_TOLERANCE.get(game_state["theme"], {}).get(game_state["level"]),
        "teams_count": len(game_state["hands"]),
        "hands": {team: [hand_card(c) for c in hand] for team, hand in game_state["hands"].items()},
        "board": [board_card(c) for c in game_state["board"]],
        "current_player": game_state["current_player"],
        "phase": phase,
        "winner": game_state["winner"],
        "pending_card": hand_card(game_state["pending_card"]) if game_state["pending_card"] else None,
        "pending_position": game_state["pending_position"],
        "final_player": game_state["final_player"],
        # The next team accepts or refuses an approximate capital
        "deciding_team": next_team(game_state, game_state["final_player"]) if phase == "capital_validation" else None,
        "final_card": hand_card(game_state["final_card"]) if game_state["final_card"] else None,
        "message": " ".join(translate(p["key"], language, **p["params"]) for p in parts) or None,
        "language": language,
        "my_team": teams.get(client_id),
        "teams_present": teams_present
    }

def change_category(game_id):
    """Change to a different category (only during playing phase with just reference card)."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "playing":
        return {"error": "Can only change category during playing phase"}

    # Only allow category change when board has just the reference card
    if len(game_state["board"]) > 1:
        return {"error": "Cannot change category after cards have been placed"}

    # Pick a different category
    old_category = game_state["category"]
    if len(game_state["category_pool"]) < 2:
        return {"error": "Only one category"}
    new_category = pick_random_category(game_state["category_pool"], exclude=old_category)

    game_state["category"] = new_category
    set_message(game_state, "new_category", category_id=new_category)

    return get_state(game_id)


def play_card(game_id, player, card_name):
    """Play a card from hand - enters placing phase."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "playing":
        return {"error": "Cannot play card now"}

    if game_state["current_player"] != player:
        return {"error": "Not your turn"}

    cards = game_state["hands"][player]
    card = next((c for c in cards if c["name"] == card_name), None)

    if card is None:
        return {"error": "Card not found"}

    # Remove card from hand and enter placing phase
    cards.remove(card)
    game_state["pending_card"] = card
    # Default position: rightmost (after all existing cards)
    game_state["pending_position"] = len(game_state["board"])
    game_state["phase"] = "placing"
    clear_message(game_state)

    return get_state(game_id)

def set_position(game_id, position):
    """Change the position of the pending card (index)."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "placing":
        return {"error": "Not in placing phase"}

    # Position is an index from 0 to len(board)
    max_pos = len(game_state["board"])
    if not isinstance(position, int) or position < 0 or position > max_pos:
        return {"error": f"Position must be between 0 and {max_pos}"}

    game_state["pending_position"] = position
    return get_state(game_id)

def validate_placement(game_id):
    """Validate the card placement and end turn."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "placing":
        return {"error": "Not in placing phase"}

    card = game_state["pending_card"]
    position = game_state["pending_position"]
    player = game_state["current_player"]

    # Insert card at the specified index
    game_state["board"].insert(position, card)

    # Clear pending state
    game_state["pending_card"] = None
    game_state["pending_position"] = None

    # Check for win condition (last card played)
    cards = game_state["hands"][player]
    if len(cards) == 0:
        game_state["final_player"] = player
        game_state["final_card"] = card
        if game_state["theme"] in THEME_DECKS:
            # Ask for the value before the reveal, which would give the answer away
            game_state["phase"] = "final_question"
            clear_message(game_state)
        else:
            game_state["phase"] = "final_validation"
            set_message(game_state, "reveal_cards")
        return get_state(game_id)

    game_state["current_player"] = next_team(game_state, player)
    game_state["phase"] = "playing"
    clear_message(game_state)

    return get_state(game_id)

def cancel_placement(game_id):
    """Cancel placement and return card to hand."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "placing":
        return {"error": "Not in placing phase"}

    player = game_state["current_player"]
    card = game_state["pending_card"]

    # Return card to hand
    game_state["hands"][player].append(card)
    game_state["pending_card"] = None
    game_state["pending_position"] = None
    game_state["phase"] = "playing"
    clear_message(game_state)

    return get_state(game_id)

def call_bluff(game_id, player):
    """Call bluff on the last played card."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "playing":
        return {"error": "Cannot call bluff now"}

    if len(game_state["board"]) < 2:
        return {"error": "Need at least 2 cards on board"}

    if game_state["current_player"] != player:
        return {"error": "Not your turn"}

    game_state["phase"] = "bluff_reveal"
    game_state["bluff_caller"] = player
    set_message(game_state, "reveal_cards")

    return get_state(game_id)

def reveal_card(game_id, index):
    """Reveal a specific card during bluff check or final validation."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] not in ("bluff_reveal", "final_validation"):
        return {"error": "Not in reveal phase"}

    if index < 0 or index >= len(game_state["board"]):
        return {"error": "Invalid card index"}

    # Mark this card as revealed
    game_state["board"][index]["revealed"] = True

    # Count revealed cards
    revealed_count = sum(1 for card in game_state["board"] if card.get("revealed", False))

    # Check if all cards revealed
    if revealed_count >= len(game_state["board"]):
        if game_state["phase"] == "bluff_reveal":
            return check_bluff_result(game_id)
        else:
            return check_final_validation_result(game_id)

    return get_state(game_id)

def check_bluff_result(game_id):
    """All cards are revealed: find who loses the bluff."""
    game_state = games[game_id]
    caller = game_state["bluff_caller"]

    if is_order_correct(game_state):
        loser = caller
        set_message(game_state, "bluff_correct", player=loser)
    else:
        # The team that just played should have called the bluff itself
        loser = previous_team(game_state, caller)
        set_message(game_state, "bluff_wrong", player=loser)

    # Wait for the players to click continue
    game_state["phase"] = "bluff_result"
    game_state["bluff_loser"] = loser
    return get_state(game_id)


def check_final_validation_result(game_id):
    """All cards are revealed after the last card was played."""
    game_state = games[game_id]
    player = game_state["final_player"]
    card = game_state["final_card"]
    game_state["phase"] = "final_validation_result"

    if not is_order_correct(game_state):
        set_message(game_state, "order_wrong", player=player)
    elif game_state["theme"] == "geo":
        game_state["phase"] = "final_question"
        clear_message(game_state)
    else:
        theme = game_state["theme"]
        answer = game_state["final_answer"]
        tolerance = ANSWER_TOLERANCE[theme][game_state["level"]]
        result = "incorrect"
        if check_number(answer, card_value(game_state, card), tolerance):
            result = "correct"
            game_state["phase"] = "game_over"
            game_state["winner"] = player
        set_message(game_state, f"{theme}_{result}", theme=theme, answered_card=card["name"],
                    answer=answer or "—", player=player)

    return get_state(game_id)


def continue_after_final_validation(game_id):
    """Start a new round after a failed last card."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "final_validation_result":
        return {"error": "Not in final validation result phase"}

    player = game_state["final_player"]
    clear_message(game_state)
    draw_new_cards(game_id, player, 2)
    start_new_round(game_id, next_team(game_state, player))
    return get_state(game_id)


def continue_after_bluff(game_id):
    """Start a new round after a bluff."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "bluff_result":
        return {"error": "Not in bluff result phase"}

    loser = game_state["bluff_loser"]
    clear_message(game_state)
    draw_new_cards(game_id, loser, 2)
    start_new_round(game_id, loser)
    return get_state(game_id)


def draw_new_cards(game_id, player, count):
    """Draw new cards for a player, as long as some are left."""
    game_state = games[game_id]
    # Always leave one card for the board
    available = available_cards(game_state, needed=count + 1)
    drawn = random.sample(available, max(0, min(count, len(available) - 1)))
    game_state["hands"][player].extend(copy_cards(drawn))


def place_reference_card(game_state):
    """Start the board with a random card."""
    card = random.choice(available_cards(game_state))
    game_state["board"] = [{**card, "is_reference": True}]


def start_new_round(game_id, starting_player):
    """Start a new round with a new category and reference card."""
    game_state = games[game_id]
    game_state["category"] = pick_random_category(game_state["category_pool"])
    game_state["current_player"] = starting_player
    game_state["phase"] = "playing"
    game_state["bluff_caller"] = None
    game_state["final_player"] = None
    game_state["final_card"] = None
    game_state["final_answer"] = None
    place_reference_card(game_state)
    if game_state["theme"] == "geo":
        append_message(game_state, "new_category", category_id=game_state["category"])


def submit_final_answer(game_id, answer):
    """Answer the final question: a capital, a year or a percentage."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "final_question":
        return {"error": "Not in final question phase"}

    # Drop characters that cannot be sent back to the page
    answer = answer.encode("utf-8", "ignore").decode()
    game_state["final_answer"] = answer
    card = game_state["final_card"]

    if game_state["theme"] in THEME_DECKS:
        game_state["phase"] = "final_validation"
        set_message(game_state, "reveal_cards")
    elif check_capital(answer, card):
        game_state["phase"] = "game_over"
        game_state["winner"] = game_state["final_player"]
        set_message(game_state, "capital_correct", capital_card=card["name"])
    else:
        # The next team may accept a close answer
        game_state["phase"] = "capital_validation"
        set_message(game_state, "capital_incorrect", answer=answer or "—", capital_card=card["name"])

    return get_state(game_id)


def validate_capital_decision(game_id, accepted):
    """The next team decides if the capital answer is acceptable."""
    if game_id not in games:
        return {"error": "No game in progress"}

    game_state = games[game_id]

    if game_state["phase"] != "capital_validation":
        return {"error": "Not in capital validation phase"}

    player = game_state["final_player"]

    if accepted:
        game_state["phase"] = "game_over"
        game_state["winner"] = player
        set_message(game_state, "capital_accepted")
    else:
        # The board is already revealed, so start a new round
        set_message(game_state, "capital_refused", capital_card=game_state["final_card"]["name"], player=player)
        draw_new_cards(game_id, player, 2)
        start_new_round(game_id, next_team(game_state, player))

    return get_state(game_id)
