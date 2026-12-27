// Oh 15% ! - Main JavaScript

const POLL_INTERVAL_MS = 1000;
const CATEGORY_SETS = {
    geo: ['basic', 'economics', 'energy', 'fun'],
    history: ['all_periods', 'moyen_age', 'renaissance', 'xviiie', 'xixe', 'xxe'],
    percentages: ['mix', 'planet', 'body', 'society', 'economy', 'daily']
};

let gameState = null;
let gameId = null;
let isLoading = false;
let isOnline = false;
let myTeam = null;           // Online only: the team played on this phone
let teamsPresent = [];       // Online only: the teams whose phone is connected
let connectionLost = false;
let shownOpponent = null;    // One phone only: the opponent whose hand is open
let pollInterval = null;
let lastRevealed = null;     // Index of the card to flip
let theme = CATEGORY_SETS[localStorage.getItem('theme')] ? localStorage.getItem('theme') : 'geo';
let currentLanguage = localStorage.getItem('language')
    || ((navigator.language || '').startsWith('en') ? 'en' : 'fr');
const clientId = getOrCreateClientId();

const $ = (id) => document.getElementById(id);

const translations = {
    fr: {
        subtitle: 'Classez vos cartes, bluffez, démasquez les autres.',
        theme_geo: 'Géographie',
        theme_history: 'Histoire',
        theme_percentages: 'Pourcentages',
        set_label_geo: 'Catégories',
        set_label_history: 'Époque',
        set_label_percentages: 'Catégories',
        set_basic: 'Basique',
        set_basic_desc: 'Population, superficie, nord/sud, est/ouest',
        set_economics: 'Économie',
        set_economics_desc: 'Basique + PIB, inflation, chômage, internet',
        set_energy: 'Énergie',
        set_energy_desc: 'Basique + consommation, renouvelable, hydraulique, gaz, charbon',
        set_fun: 'Avancé',
        set_fun_desc: 'Basique + forêts, population urbaine, pollution, alcool, fertilité',
        set_all_periods: 'Toutes les époques',
        set_all_periods_desc: 'De 476 à 1999',
        set_moyen_age: 'Moyen Âge',
        set_renaissance: 'Renaissance',
        set_xviiie: 'XVIIIe siècle',
        set_xixe: 'XIXe siècle',
        set_xxe: 'XXe siècle',
        set_mix: 'Mélange',
        set_mix_desc: 'Des statistiques de tous les domaines',
        set_planet: 'Planète',
        set_planet_desc: 'Eau, forêts, climat, énergie, animaux',
        set_body: 'Corps et santé',
        set_body_desc: 'Corps humain, habitudes, médecine',
        set_society: 'Société',
        set_society_desc: 'Population, familles, école, vote',
        set_economy: 'Économie',
        set_economy_desc: 'Richesse, travail, impôts, commerce',
        set_daily: 'Quotidien',
        set_daily_desc: 'Logement, transports, loisirs, repas',
        level_label: 'Niveau',
        level_1: 'Facile',
        level_2: 'Moyen',
        level_3: 'Difficile',
        level_geo_1: 'Les pays les plus connus',
        level_geo_2: 'Des pays un peu moins connus en plus',
        level_geo_3: 'Tous les pays',
        level_history_1: 'Grandes dates, année à 20 ans près',
        level_history_2: 'Plus d\'événements, année à 10 ans près',
        level_history_3: 'Tous les événements, année à 5 ans près',
        level_percentages_1: 'Ordres de grandeur connus, réponse à 15 points près',
        level_percentages_2: 'Des chiffres plus surprenants, à 10 points près',
        level_percentages_3: 'Toutes les cartes, réponse à 5 points près',
        teams_label: 'Équipes',
        cards_label: 'Cartes par équipe',
        start_button: 'Jouer sur ce téléphone',
        start_online_button: 'Un téléphone par équipe',
        join_placeholder: 'Code reçu',
        join_button: 'Rejoindre',
        join_error: 'Partie introuvable. Vérifiez le code.',
        network_error: 'Connexion au jeu impossible. Réessayez.',
        game_lost: 'Cette partie n\'existe plus. Lancez-en une nouvelle.',
        game_full: 'Toutes les équipes sont prises. Réessayez dans une minute.',
        leave_confirm: 'Quitter la partie en cours ?',
        new_tab: '(nouvel onglet)',
        board_label: 'Cartes posées',
        slot_before: 'Placer avant {card}',
        slot_end: 'Placer à la fin',
        placed_before: '{card} est avant {next}.',
        placed_end: '{card} est à la fin.',
        online_status: 'Code {code}, équipes connectées : {n} sur {total}',
        team_away: 'L\'équipe {team} n\'est pas connectée. Code : {code}',
        home_title: 'Retour au menu',
        rules_title: 'Règles',
        change_category_title: 'Changer de catégorie',
        switch_language: 'Switch to English',
        team: 'Équipe {team}',
        team_you: 'Votre équipe',
        cards_left: '{n} cartes',
        card_left: '1 carte',
        your_turn: 'Équipe {team} : choisissez une carte',
        your_turn_bluff: 'Équipe {team} : posez une carte ou criez au bluff',
        place_card: 'Touchez un + pour déplacer la carte',
        waiting_turn: 'L\'équipe {team} joue…',
        waiting_answer: 'L\'équipe {team} répond à la question finale…',
        waiting_decision: 'L\'équipe {team} décide si la réponse est acceptée…',
        bluff_button: 'BLUFF !',
        cancel_button: 'Annuler',
        validate_button: 'Valider',
        continue_button: 'Continuer',
        question_geo: 'Équipe {team} : quelle est la capitale ?',
        question_history: 'Équipe {team} : en quelle année ? (à {tolerance} ans près)',
        question_percentages: 'Équipe {team} : quel pourcentage ? (à {tolerance} points près)',
        dont_know_button: 'Je ne sais pas',
        decision_title: 'Équipe {team} : acceptez-vous ?',
        accept_button: 'Accepter',
        refuse_button: 'Refuser',
        winner_text: '🎉 L\'équipe {team} gagne !',
        replay_button: 'Rejouer',
        close_button: 'Compris !',
        more_info: 'En savoir plus',
        source: 'Source : {source}',
        low: 'Plus petit', high: 'Plus grand',
        low_north_south: 'Sud', high_north_south: 'Nord',
        low_east_west: 'Ouest', high_east_west: 'Est',
        low_history: 'Plus ancien', high_history: 'Plus récent',
        invite_title: 'Invitez les autres équipes',
        invite_open: 'Sur chaque autre téléphone, ouvrez :',
        invite_open_local: 'Sur chaque autre téléphone, connecté au même Wi-Fi, ouvrez :',
        invite_code: 'puis entrez ce code :',
        invite_copy: 'Copier le lien',
        invite_copied: 'Lien copié !'
    },
    en: {
        subtitle: 'Sort your cards, bluff, catch the others out.',
        theme_geo: 'Geography',
        theme_history: 'History',
        theme_percentages: 'Percentages',
        set_label_geo: 'Categories',
        set_label_history: 'Period',
        set_label_percentages: 'Categories',
        set_basic: 'Basic',
        set_basic_desc: 'Population, area, north/south, east/west',
        set_economics: 'Economics',
        set_economics_desc: 'Basic + GDP, inflation, unemployment, internet',
        set_energy: 'Energy',
        set_energy_desc: 'Basic + consumption, renewables, hydro, gas, coal',
        set_fun: 'Advanced',
        set_fun_desc: 'Basic + forests, urban population, pollution, alcohol, fertility',
        set_all_periods: 'All periods',
        set_all_periods_desc: 'From 476 to 1999',
        set_moyen_age: 'Middle Ages',
        set_renaissance: 'Renaissance',
        set_xviiie: '18th century',
        set_xixe: '19th century',
        set_xxe: '20th century',
        set_mix: 'Mix',
        set_mix_desc: 'Statistics from every field',
        set_planet: 'Planet',
        set_planet_desc: 'Water, forests, climate, energy, animals',
        set_body: 'Body and health',
        set_body_desc: 'Human body, habits, medicine',
        set_society: 'Society',
        set_society_desc: 'Population, families, school, voting',
        set_economy: 'Economy',
        set_economy_desc: 'Wealth, work, taxes, trade',
        set_daily: 'Everyday life',
        set_daily_desc: 'Housing, transport, leisure, meals',
        level_label: 'Level',
        level_1: 'Easy',
        level_2: 'Medium',
        level_3: 'Hard',
        level_geo_1: 'The best-known countries',
        level_geo_2: 'Adds some lesser-known countries',
        level_geo_3: 'Every country',
        level_history_1: 'Major dates, year within 20 years',
        level_history_2: 'More events, year within 10 years',
        level_history_3: 'Every event, year within 5 years',
        level_percentages_1: 'Familiar orders of magnitude, answer within 15 points',
        level_percentages_2: 'More surprising figures, within 10 points',
        level_percentages_3: 'Every card, answer within 5 points',
        teams_label: 'Teams',
        cards_label: 'Cards per team',
        start_button: 'Play on this phone',
        start_online_button: 'One phone per team',
        join_placeholder: 'Game code',
        join_button: 'Join',
        join_error: 'Game not found. Check the code.',
        network_error: 'Cannot reach the game. Try again.',
        game_lost: 'This game no longer exists. Start a new one.',
        game_full: 'All the teams are taken. Try again in a minute.',
        leave_confirm: 'Leave the current game?',
        new_tab: '(new tab)',
        board_label: 'Cards on the board',
        slot_before: 'Place before {card}',
        slot_end: 'Place at the end',
        placed_before: '{card} is before {next}.',
        placed_end: '{card} is at the end.',
        online_status: 'Code {code}, teams connected: {n} of {total}',
        team_away: 'Team {team} is not connected. Code: {code}',
        home_title: 'Back to menu',
        rules_title: 'Rules',
        change_category_title: 'Change category',
        switch_language: 'Passer en français',
        team: 'Team {team}',
        team_you: 'Your team',
        cards_left: '{n} cards',
        card_left: '1 card',
        your_turn: 'Team {team}: pick a card',
        your_turn_bluff: 'Team {team}: play a card or call the bluff',
        place_card: 'Tap a + to move the card',
        waiting_turn: 'Team {team} is playing…',
        waiting_answer: 'Team {team} is answering the final question…',
        waiting_decision: 'Team {team} is deciding whether to accept the answer…',
        bluff_button: 'BLUFF!',
        cancel_button: 'Cancel',
        validate_button: 'Confirm',
        continue_button: 'Continue',
        question_geo: 'Team {team}: what is the capital?',
        question_history: 'Team {team}: what year? (within {tolerance} years)',
        question_percentages: 'Team {team}: what percentage? (within {tolerance} points)',
        dont_know_button: 'I don\'t know',
        decision_title: 'Team {team}: do you accept?',
        accept_button: 'Accept',
        refuse_button: 'Refuse',
        winner_text: '🎉 Team {team} wins!',
        replay_button: 'Play again',
        close_button: 'Got it!',
        more_info: 'Read more',
        source: 'Source: {source}',
        low: 'Smaller', high: 'Larger',
        low_north_south: 'South', high_north_south: 'North',
        low_east_west: 'West', high_east_west: 'East',
        low_history: 'Older', high_history: 'More recent',
        invite_title: 'Invite the other teams',
        invite_open: 'On each other phone, open:',
        invite_open_local: 'On each other phone, on the same Wi-Fi, open:',
        invite_code: 'then enter this code:',
        invite_copy: 'Copy the link',
        invite_copied: 'Link copied!'
    }
};

function getOrCreateClientId() {
    let id = localStorage.getItem('clientId');
    if (!id) {
        id = `client-${Math.random().toString(36).slice(2, 12)}`;
        localStorage.setItem('clientId', id);
    }
    return id;
}

function t(key, params = {}) {
    const template = translations[currentLanguage][key] || key;
    return template.replace(/\{(\w+)\}/g, (_, token) => params[token]);
}

function applyTranslations() {
    document.documentElement.lang = currentLanguage;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-label]').forEach((el) => {
        el.title = t(el.dataset.i18nLabel);
        el.setAttribute('aria-label', el.title);
    });
    $('language-btn').textContent = currentLanguage === 'fr' ? 'EN' : 'FR';
    $('language-btn').title = t('switch_language');
    $('language-btn').setAttribute('aria-label', `${$('language-btn').textContent} – ${t('switch_language')}`);
    renderThemeOptions();
}

// ---------- Start screen ----------

function renderThemeOptions() {
    document.querySelectorAll('.theme-btn').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.dataset.theme === theme);
    });
    $('category-set-label').textContent = t(`set_label_${theme}`);
    const select = $('category-set-select');
    select.replaceChildren(...CATEGORY_SETS[theme].map((id) => new Option(t(`set_${id}`), id)));
    const stored = localStorage.getItem(`categorySet_${theme}`);
    if (CATEGORY_SETS[theme].includes(stored)) select.value = stored;
    const level = localStorage.getItem('level') || '1';
    $('level-select').replaceChildren(...['1', '2', '3'].map((id) => new Option(t(`level_${id}`), id)));
    $('level-select').value = level;
    renderDescriptions();
}

function renderDescriptions() {
    $('level-desc').textContent = t(`level_${theme}_${$('level-select').value}`);
    const key = `set_${$('category-set-select').value}_desc`;
    $('category-set-desc').textContent = translations[currentLanguage][key] || '';
}

function chooseTheme(newTheme) {
    theme = newTheme;
    localStorage.setItem('theme', theme);
    renderThemeOptions();
}

// ---------- Server calls ----------

async function api(endpoint, body = null) {
    const options = body
        ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
        : {};
    try {
        const res = await fetch(`/api/${endpoint}`, options);
        return await res.json();
    } catch (err) {
        return { error: t('network_error'), network: true };
    }
}

// Say what went wrong, in the open window if there is one
function showError(result) {
    if (result.error === 'No game in progress') {
        goHome();
        $('start-message').textContent = t('game_lost');
    } else if (result.network) {
        connectionLost = true;
        (document.querySelector('dialog[open] .error') || $('status')).textContent = result.error;
    }
    // Otherwise the other phone acted first: the next poll refreshes the screen
}

// Send a player action, then show the new state
async function act(endpoint, params = {}) {
    if (isLoading || !gameState) return;
    isLoading = true;
    const result = await api(endpoint, { game_id: gameId, ...params });
    isLoading = false;
    if (!gameState) return;
    if (result.error) {
        showError(result);
        return;
    }
    gameState = result;
    render();
    restoreFocus();
}

async function fetchState(id) {
    return api(`game-state?game_id=${encodeURIComponent(id)}&client_id=${clientId}`);
}

async function poll() {
    if (!gameId || isLoading) return;
    const before = gameState;
    const state = await fetchState(gameId);
    // Ignore the answer if a player acted meanwhile
    if (isLoading || gameState !== before) return;
    if (state.error) {
        showError(state);
        return;
    }
    if (!state.my_team) {
        goHome();
        $('start-message').textContent = t('game_full');
        return;
    }
    // Who is connected only changes the code button and the status, so that the player keeps their place
    const content = (game) => JSON.stringify({ ...game, my_team: 0, teams_present: 0 });
    const changed = content(state) !== content(before) || connectionLost;
    const complete = (teams) => teams.length === state.teams_count;
    if (complete(state.teams_present) && !complete(teamsPresent)) toggleModal('invite-modal', false);
    const presenceChanged = String(state.teams_present) !== String(teamsPresent);
    myTeam = state.my_team;
    teamsPresent = state.teams_present;
    renderOnlineButton();
    if (changed) {
        gameState = state;
        render();
        restoreFocus();
    } else if (presenceChanged) {
        $('status').textContent = getStatusText(myTeam === gameState.current_player);
    }
}

// ---------- Starting, joining and leaving ----------

function openGame(state, online) {
    gameState = state;
    gameId = state.game_id;
    isOnline = online;
    myTeam = online ? state.my_team : null;
    teamsPresent = state.teams_present;
    shownOpponent = null;
    // Online games keep their code in the URL, so that they can be shared and reloaded
    history.replaceState({}, '', online ? `?join=${gameId}` : '/');
    $('start-screen').classList.add('hidden');
    $('game-screen').classList.remove('hidden');
    clearInterval(pollInterval);
    if (online) pollInterval = setInterval(poll, POLL_INTERVAL_MS);
    render();
    restoreFocus();
}

async function startGame(online) {
    const state = await api('new-game', {
        theme,
        category_set: $('category-set-select').value,
        teams_count: Number($('teams-count').value),
        cards_per_player: Number($('cards-count').value),
        level: Number($('level-select').value),
        language: currentLanguage,
        client_id: online ? clientId : null
    });
    $('start-message').textContent = state.error || '';
    if (state.error) return;
    openGame(state, online);
    if (online) showInvite();
}

async function restartGame() {
    await act('new-game', {
        theme: gameState.theme,
        category_set: gameState.category_set,
        teams_count: gameState.teams_count,
        cards_per_player: gameState.cards_per_player,
        level: gameState.level,
        language: gameState.language
    });
}

async function joinGame(code) {
    const state = await fetchState(code.trim().toUpperCase());
    const error = state.network ? state.error : state.error ? t('join_error') : !state.my_team ? t('game_full') : '';
    $('start-message').textContent = error;
    $('join-input').setAttribute('aria-invalid', Boolean(error));
    if (error) {
        if (!state.network) history.replaceState({}, '', '/');
        $('join-input').focus();
        return;
    }
    currentLanguage = state.language;
    applyTranslations();
    openGame(state, true);
}

function goHome() {
    clearInterval(pollInterval);
    gameState = null;
    gameId = null;
    history.replaceState({}, '', '/');
    document.querySelectorAll('dialog').forEach((dialog) => dialog.close());
    $('game-screen').classList.add('hidden');
    $('start-screen').classList.remove('hidden');
    $('start-message').textContent = '';
    $('start-title').focus();
}

// Address the other phone can open ("localhost" only works on this computer)
async function getShareOrigin() {
    if (!['localhost', '127.0.0.1'].includes(location.hostname)) return location.origin;
    const { address } = await api('network-address');
    return address ? `${location.protocol}//${address}:${location.port}` : location.origin;
}

async function showInvite() {
    // The online site uses https, a game hosted on a computer uses http
    $('invite-open').textContent = t(location.protocol === 'https:' ? 'invite_open' : 'invite_open_local');
    $('invite-code').textContent = gameId;
    $('invite-copy-btn').textContent = t('invite_copy');
    toggleModal('invite-modal', true);
    $('invite-address').textContent = await getShareOrigin();
}

async function copyInviteLink() {
    const link = `${$('invite-address').textContent}/?join=${gameId}`;
    if (navigator.clipboard) {
        await navigator.clipboard.writeText(link);
    } else {
        // The clipboard API is not available over plain http on a local network
        const input = document.createElement('textarea');
        input.value = link;
        $('invite-modal').appendChild(input);  // The rest of the page is inactive
        input.select();
        document.execCommand('copy');
        input.remove();
    }
    $('invite-copy-btn').textContent = t('invite_copied');
}

// ---------- Rendering ----------

function toggleModal(id, open) {
    if (open && !$(id).open) $(id).showModal();
    if (!open && $(id).open) $(id).close();
}

// Rendering replaces the buttons: send the keyboard to the next useful one
function restoreFocus() {
    const active = document.activeElement;
    const kept = active && active !== document.body && active.getClientRects().length > 0;
    if (kept || document.querySelector('dialog[open]')) return;
    const next = ['.to-reveal', '#validate-btn', '#continue-btn', '#hand-cards button']
        .map((selector) => document.querySelector(selector))
        .find((el) => el && el.getClientRects().length > 0);
    (next || $('status')).focus({ preventScroll: true });
}

// Format hemisphere values with sign and direction
function formatHemisphere(value, positiveLabel, negativeLabel) {
    const num = Number(value);
    if (Number.isNaN(num)) return value.toString();
    const sign = num >= 0 ? '+' : '-';
    const label = num >= 0 ? positiveLabel : negativeLabel;
    const absVal = Math.abs(num);
    const formatted = absVal.toFixed(1).replace(/\.0$/, '');
    return `${sign}${formatted} ${label}`;
}

// Format numbers for display
function formatValue(value, category) {
    const num = Number(value);
    const units = currentLanguage === 'en' ? {
        population: { billion: ' B', million: ' M', thousand: ' k' },
        area: { million: ' M km²', thousand: 'k km²', unit: ' km²' },
        gdp: { trillion: ' T$', billion: ' B$', million: ' M$', unit: ' $' },
        life_expectancy: ' yrs',
        mobile_subscriptions: ' /100',
        population_density: ' people/km²',
        percent: ' %',
        air_pollution: ' ug/m3',
        energy_use: ' kg oe',
        alcohol: ' L',
        fertility_rate: ' births/woman'
    } : {
        population: { billion: ' Mrd', million: ' M', thousand: ' k' },
        area: { million: ' M km²', thousand: 'k km²', unit: ' km²' },
        gdp: { trillion: ' T$', billion: ' Mrd$', million: ' M$', unit: ' $' },
        life_expectancy: ' ans',
        mobile_subscriptions: ' /100',
        population_density: ' hab/km²',
        percent: ' %',
        air_pollution: ' ug/m3',
        energy_use: ' kg eq',
        alcohol: ' L',
        fertility_rate: ' enfants/femme'
    };

    if (category === 'population') {
        if (num >= 1e9) return (num / 1e9).toFixed(1) + units.population.billion;
        if (num >= 1e6) return (num / 1e6).toFixed(1) + units.population.million;
        if (num >= 1e3) return (num / 1e3).toFixed(0) + units.population.thousand;
        return num.toString();
    }
    if (category === 'area') {
        if (num >= 1e6) return (num / 1e6).toFixed(2) + units.area.million;
        if (num >= 1e3) return (num / 1e3).toFixed(0) + units.area.thousand;
        return num + units.area.unit;
    }
    if (category === 'gdp') {
        if (num >= 1e12) return (num / 1e12).toFixed(1) + units.gdp.trillion;
        if (num >= 1e9) return (num / 1e9).toFixed(0) + units.gdp.billion;
        if (num >= 1e6) return (num / 1e6).toFixed(0) + units.gdp.million;
        return num + units.gdp.unit;
    }
    if (category === 'life_expectancy') {
        return num.toFixed(1) + units.life_expectancy;
    }
    if (category === 'mobile_subscriptions') {
        return num.toFixed(1) + units.mobile_subscriptions;
    }
    if (category === 'population_density') {
        return num.toFixed(1) + units.population_density;
    }
    if (category === 'inflation') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'internet_users') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'unemployment') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'forest_area') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'urban_population') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'air_pollution') {
        return num.toFixed(1) + units.air_pollution;
    }
    if (category === 'renewable_electricity') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'electricity_from_hydro') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'electricity_from_gas') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'electricity_from_oil') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'electricity_from_coal') {
        return num.toFixed(1) + units.percent;
    }
    if (category === 'energy_use_per_capita') {
        return num.toFixed(0) + units.energy_use;
    }
    if (category === 'alcohol_consumption') {
        return num.toFixed(1) + units.alcohol;
    }
    if (category === 'fertility_rate') {
        return num.toFixed(1) + units.fertility_rate;
    }
    if (category === 'north_south') {
        return formatHemisphere(value, 'N', 'S');
    }
    if (category === 'east_west') {
        return formatHemisphere(value, 'E', currentLanguage === 'fr' ? 'O' : 'W');
    }
    return value.toString();
}

function createCard(card, { onClick = null, showDetails = false, hiddenValue = false, className = '' } = {}) {
    const div = document.createElement(onClick ? 'button' : 'div');
    div.className = `card ${className}`;
    if (card.is_reference) div.classList.add('reference');
    if (onClick) div.addEventListener('click', onClick);

    const addLine = (tag, cls, text) => {
        const el = document.createElement(tag);
        el.className = cls;
        el.textContent = text;
        div.appendChild(el);
        return el;
    };
    if (card.flag) addLine('span', 'flag', card.flag);
    addLine('span', 'name', card.name);
    if (card.scope) addLine('span', 'scope', card.scope);
    if (hiddenValue && card.value === undefined) addLine('span', 'value', '?');
    if (card.value !== undefined) {
        div.classList.add('revealed');
        addLine('span', 'value', cardValueText(card));
    }
    if (showDetails && card.description) addLine('span', 'description', card.description);
    if (showDetails && card.link) {
        const link = addLine('a', 'more-link', card.source ? t('source', { source: card.source }) : t('more_info'));
        link.href = card.link;
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', `${link.textContent}, ${card.name} ${t('new_tab')}`);
    }
    return div;
}

async function revealCard(index) {
    lastRevealed = index;
    await act('reveal-card', { index });
    const card = gameState && gameState.board[index];
    if (card && card.value !== undefined) $('announcer').textContent = `${card.name} : ${cardValueText(card)}`;
}

function cardValueText(card) {
    if (gameState.theme === 'history') return card.value;
    if (gameState.theme === 'percentages') return `${card.value.toLocaleString(currentLanguage)}${currentLanguage === 'fr' ? '\u00a0' : ''}%`;
    return formatValue(card.value, gameState.category);
}

// Card name on a single line, for small labels
function cardTitle(card) {
    return [card.flag, card.name, card.scope && `(${card.scope})`].filter(Boolean).join(' ');
}

function createSlot(index) {
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.textContent = '+';
    const next = gameState.board[index];
    slot.setAttribute('aria-label', next ? t('slot_before', { card: next.name }) : t('slot_end'));
    slot.addEventListener('click', async () => {
        const card = gameState.pending_card.name;
        await act('set-position', { position: index });
        $('announcer').textContent = next ? t('placed_before', { card, next: next.name }) : t('placed_end', { card });
    });
    return slot;
}

function renderBoard(canPlay) {
    const { phase, board, pending_card: pending, pending_position: position } = gameState;
    const revealing = phase === 'bluff_reveal' || phase === 'final_validation';
    const showDetails = phase === 'bluff_result' || phase === 'final_validation_result';

    const elements = board.map((card, index) => createCard(card, {
        showDetails,
        hiddenValue: true,
        className: revealing && !card.revealed ? 'to-reveal' : index === lastRevealed ? 'flip' : '',
        onClick: revealing && !card.revealed ? () => revealCard(index) : null
    }));
    lastRevealed = null;

    if (phase === 'placing') {
        const slots = board.concat(null).map((_, i) => {
            if (i === position) return createCard(pending, { hiddenValue: true, className: 'pending' });
            return canPlay ? createSlot(i) : null;
        });
        const mixed = slots.flatMap((slot, i) => [slot, elements[i]]).filter(Boolean);
        $('board-cards').replaceChildren(...mixed);
        $('board-cards').querySelector('.pending').scrollIntoView({ inline: 'center', block: 'nearest' });
    } else {
        $('board-cards').replaceChildren(...elements);
    }

    const axis = gameState.theme === 'history' ? '_history'
        : ['north_south', 'east_west'].includes(gameState.category) ? `_${gameState.category}` : '';
    $('board-cards').setAttribute('aria-label', t('board_label'));
    $('axis-low').textContent = t(`low${axis}`);
    $('axis-high').textContent = t(`high${axis}`);
}

// The other teams, in the order they play
function renderOpponents(team) {
    const buttons = [...document.querySelectorAll('.opponent-btn')];
    const count = gameState.teams_count;
    buttons.forEach((btn, i) => {
        btn.classList.toggle('hidden', i > count - 2);
        if (i <= count - 2) renderOpponent(btn, (team + i) % count + 1, i === shownOpponent);
    });
    const shown = isOnline ? undefined : gameState.hands[buttons[shownOpponent]?.dataset.team];
    $('opponent-cards').classList.toggle('hidden', !shown);
    $('opponent-cards').replaceChildren(...(shown || []).map((card) => {
        const chip = document.createElement('span');
        chip.textContent = cardTitle(card);
        return chip;
    }));
}

function renderOpponent(btn, team, open) {
    const cards = gameState.hands[team];
    const count = cards.length === 1 ? t('card_left') : t('cards_left', { n: cards.length });
    const name = document.createElement('b');
    name.textContent = t('team', { team });
    const backs = document.createElement('span');
    backs.className = 'card-backs';
    backs.append(...cards.map(() => document.createElement('i')));
    const total = document.createElement('span');
    total.textContent = count;
    btn.replaceChildren(name, backs, total);
    btn.setAttribute('aria-expanded', open);
    btn.disabled = isOnline;  // With one phone per team, each hand stays on its phone
    btn.dataset.team = team;
}

function getStatusText(canPlay) {
    const { phase, message, current_player: current, final_player: finalPlayer } = gameState;
    const waitFor = (key, team) => {
        if (!isOnline || team === myTeam) return '';
        return teamsPresent.includes(team) ? t(key, { team }) : t('team_away', { team, code: gameId });
    };
    if (phase === 'placing') return canPlay ? t('place_card') : waitFor('waiting_turn', current);
    if (phase === 'final_question') return waitFor('waiting_answer', finalPlayer);
    if (phase === 'capital_validation') return waitFor('waiting_decision', gameState.deciding_team);
    if (phase !== 'playing') return message;
    const turn = canPlay ? t(gameState.board.length > 1 ? 'your_turn_bluff' : 'your_turn', { team: current })
        : waitFor('waiting_turn', current);
    return [message, turn].filter(Boolean).join(' ');
}

function renderModals() {
    const { phase, theme: gameTheme, final_player: finalPlayer, final_card: card, message, winner } = gameState;
    const decidingTeam = gameState.deciding_team;

    const asking = phase === 'final_question' && (!isOnline || myTeam === finalPlayer);
    if (!asking) $('question-input').value = '';
    $('question-input').inputMode = { geo: 'text', history: 'numeric', percentages: 'decimal' }[gameTheme];
    if (asking) {
        $('question-title').textContent = t(`question_${gameTheme}`, {
            team: finalPlayer, tolerance: gameState.answer_tolerance
        });
        $('question-card').textContent = cardTitle(card);
    }
    toggleModal('question-modal', asking);

    const deciding = phase === 'capital_validation' && (!isOnline || myTeam === decidingTeam);
    if (deciding) {
        $('decision-title').textContent = t('decision_title', { team: decidingTeam });
        $('decision-text').textContent = message;
    }
    toggleModal('decision-modal', deciding);

    if (phase === 'game_over') {
        $('winner-text').textContent = t('winner_text', { team: winner });
        $('gameover-message').textContent = message;
    }
    toggleModal('gameover-modal', phase === 'game_over');
}

function renderOnlineButton() {
    const { teams_count: total } = gameState;
    const label = t('online_status', { code: gameId, n: teamsPresent.length, total });
    $('online-btn').classList.toggle('hidden', !isOnline);
    $('online-btn').classList.toggle('connected', teamsPresent.length === total);
    $('online-btn').textContent = gameId;
    $('online-btn').title = label;
    $('online-btn').setAttribute('aria-label', label);
}

function render() {
    connectionLost = false;
    $('announcer').textContent = '';
    document.querySelectorAll('.error').forEach((el) => { el.textContent = ''; });
    const { phase, current_player: current } = gameState;
    const canPlay = !isOnline || myTeam === current;
    // One phone: the team whose turn it is. One phone per team: always this phone's team.
    const team = isOnline ? (myTeam || 1) : current;

    $('game-screen').dataset.theme = gameState.theme;
    $('category-name').textContent = gameState.category_label;
    $('change-category-btn').classList.toggle('hidden', !gameState.can_change_category || !canPlay);
    renderOnlineButton();

    renderOpponents(team);
    renderBoard(canPlay);

    const active = phase === 'playing' && canPlay;
    $('hand-area').dataset.team = team;
    $('hand-area').classList.toggle('active', active);
    $('hand-label').textContent = isOnline ? `${t('team_you')} (${team})` : t('team', { team });
    $('hand-cards').replaceChildren(...gameState.hands[team].map((card) => createCard(card, {
        onClick: active ? () => act('play-card', { player: current, card_name: card.id }) : null
    })));

    $('status').textContent = getStatusText(canPlay);

    const placing = phase === 'placing' && canPlay;
    $('bluff-btn').classList.toggle('hidden', !active || gameState.board.length < 2);
    $('cancel-btn').classList.toggle('hidden', !placing);
    $('validate-btn').classList.toggle('hidden', !placing);
    $('continue-btn').classList.toggle('hidden', !phase.endsWith('_result'));

    renderModals();
}

// ---------- Rules ----------

async function showRules() {
    const res = await fetch(`/api/rules?lang=${currentLanguage}`).catch(() => null);
    const lines = (res && res.ok ? await res.text() : t('network_error')).split('\n').filter((line) => line.trim());
    $('rules-content').replaceChildren(...lines.map((line) => {
        const tag = line.startsWith('# ') ? 'h2' : line.startsWith('## ') ? 'h3' : 'p';
        const el = document.createElement(tag);
        el.textContent = line.replace(/^#+ /, '');
        return el;
    }));
    toggleModal('rules-modal', true);
    $('rules-content').parentElement.scrollTop = 0;
}

// ---------- Event listeners ----------

document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => chooseTheme(btn.dataset.theme));
});
$('category-set-select').addEventListener('change', (e) => {
    localStorage.setItem(`categorySet_${theme}`, e.target.value);
    renderDescriptions();
});
$('level-select').addEventListener('change', (e) => {
    localStorage.setItem('level', e.target.value);
    renderDescriptions();
});
$('language-btn').addEventListener('click', () => {
    currentLanguage = currentLanguage === 'fr' ? 'en' : 'fr';
    localStorage.setItem('language', currentLanguage);
    applyTranslations();
});
$('start-btn').addEventListener('click', () => startGame(false));
$('start-online-btn').addEventListener('click', () => startGame(true));
$('join-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if ($('join-input').value.trim()) joinGame($('join-input').value);
});

$('home-btn').addEventListener('click', () => {
    if (confirm(t('leave_confirm'))) goHome();
});
$('gameover-home-btn').addEventListener('click', goHome);
$('restart-btn').addEventListener('click', restartGame);
$('rules-btn').addEventListener('click', showRules);
$('close-rules-btn').addEventListener('click', () => toggleModal('rules-modal', false));
$('online-btn').addEventListener('click', showInvite);
$('invite-close-btn').addEventListener('click', () => toggleModal('invite-modal', false));
$('invite-copy-btn').addEventListener('click', copyInviteLink);
document.querySelectorAll('.opponent-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => {
        shownOpponent = shownOpponent === i ? null : i;
        render();
    });
});

$('change-category-btn').addEventListener('click', () => act('change-category'));
$('bluff-btn').addEventListener('click', () => act('call-bluff', { player: gameState.current_player }));
$('cancel-btn').addEventListener('click', () => act('cancel-placement'));
$('validate-btn').addEventListener('click', () => act('validate-placement'));
$('continue-btn').addEventListener('click', () => {
    act(gameState.phase === 'bluff_result' ? 'continue-after-bluff' : 'continue-after-final-validation');
});
$('question-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const answer = $('question-input').value.trim();
    if (answer) act('final-answer', { answer });
});
$('question-skip').addEventListener('click', () => act('final-answer', { answer: '' }));
$('accept-btn').addEventListener('click', () => act('capital-decision', { accepted: true }));
$('refuse-btn').addEventListener('click', () => act('capital-decision', { accepted: false }));

// The game needs an answer in these windows: Escape does not close them
['question-modal', 'decision-modal', 'gameover-modal'].forEach((id) => {
    $(id).addEventListener('cancel', (e) => e.preventDefault());
    $(id).addEventListener('close', () => { if (gameState) renderModals(); });
});

applyTranslations();
const joinCode = new URLSearchParams(location.search).get('join');
if (joinCode) joinGame(joinCode);
