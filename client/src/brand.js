// Nom et signature : à changer ici (et dans index.html, balise <title>).
export const APP_NAME = 'ORQIVANA';
export const APP_TAGLINE = 'PLAY • LEARN • WIN';
export const asset = (name) => `/assets/${name}.webp`;

// Les identifiants sont ceux du serveur (voir server/game/rules.js).
export const CATEGORIES = {
  culture:  { label: 'Culture générale',         desc: 'Testez vos connaissances !', img: 'culture-generale',       tone: 'blue' },
  afrique:  { label: 'Afrique',                  desc: 'Découvrez notre continent !', img: 'afrique',                tone: 'green' },
  sciences: { label: 'Sciences & technologies',  desc: 'Explorez le savoir !',        img: 'sciences-technologies',  tone: 'cyan' },
  sport:    { label: 'Sport',                    desc: 'Testez vos compétences !',    img: 'sport',                  tone: 'lime' },
  histoire: { label: 'Histoire & civilisations', desc: 'Voyagez dans le temps !',     img: 'histoire-civilisations', tone: 'orange' },
  crypto:   { label: 'Crypto, blockchain & Web3', desc: 'Apprendre sans spéculer.',   img: 'crypto-web3',            tone: 'violet' },
};
// Traductions anglaises des libellés (le français reste la valeur par défaut).
export const CAT_EN = {
  culture: ['General knowledge', 'Test your knowledge!'], afrique: ['Africa', 'Discover our continent!'],
  sciences: ['Science & technology', 'Explore knowledge!'], sport: ['Sports', 'Test your skills!'],
  histoire: ['History & civilizations', 'Travel through time!'], crypto: ['Crypto, blockchain & Web3', 'Learn without speculating.'],
};
export const MODE_EN = { solo: ['Solo', '10 questions'], chrono: ['Timed', '60 seconds'], survie: ['Survival', '3 lives'], duel: ['Duel', 'Soon'], tournoi: ['Tournament', 'Soon'], defi_jour: ['Daily challenge', ''] };
export const RANK_EN = { Débutant: 'Beginner', Explorateur: 'Explorer', Expert: 'Expert', Maître: 'Master', Légende: 'Legend' };
export const catLabel = (id, lang) => (lang === 'en' ? CAT_EN[id]?.[0] : null) || CATEGORIES[id]?.label || id;
export const catDesc = (id, lang) => (lang === 'en' ? CAT_EN[id]?.[1] : null) || CATEGORIES[id]?.desc || '';
export const modeLabel = (id, lang) => (lang === 'en' ? MODE_EN[id]?.[0] : null) || MODE_LABEL[id] || id;
export const modeHint = (m, lang) => (lang === 'en' ? MODE_EN[m.id]?.[1] : null) || m.hint;
export const rankLabel = (r, lang) => (lang === 'en' ? RANK_EN[r] : null) || r;
export const CATEGORY_IDS = Object.keys(CATEGORIES);

// Modes réellement jouables : solo, chrono, survie. Duel et tournoi ne sont pas encore pris en charge par le serveur.
export const MODES = [
  { id: 'solo',    label: 'Solo',    hint: '10 questions', glyph: '◆', tone: 'violet' },
  { id: 'chrono',  label: 'Chrono',  hint: '60 secondes',  glyph: '◷', tone: 'blue' },
  { id: 'survie',  label: 'Survie',  hint: '3 vies',       glyph: '♥', tone: 'orange' },
  { id: 'duel',    label: 'Duel',    hint: 'Bientôt',      glyph: '⚔', tone: 'green', soon: true },
  { id: 'tournoi', label: 'Tournoi', hint: 'Bientôt',      glyph: '♛', tone: 'pink',  soon: true },
];
export const MODE_LABEL = { solo: 'Solo', chrono: 'Chrono', survie: 'Survie', defi_jour: 'Défi du jour' };

export function countdown(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
}

// Récompenses et missions : le serveur envoie le français, l'anglais est tenu ici par identifiant.
const BADGE_EN = {
  premiere_partie: ['First game', 'Finish your first game.'],
  explorateur: ['Explorer', 'Finish games in 2 different categories.'],
  sans_faute: ['Flawless', 'Win a Solo game or a daily challenge with no mistake (5 questions minimum).'],
  defi_du_jour: ['Challenge accepted', 'Finish a daily challenge.'],
  survivant: ['Survivor', 'Give 10 correct answers in a Survival game.'],
  niveau_5: ['Level 5', 'Reach level 5.'],
};
const MISSION_EN = { repondre_10: 'Answer 10 questions', deux_categories: 'Play in 2 categories', finir_partie: 'Finish a game' };
export const badgeText = (b, lang) => (lang === 'en' && BADGE_EN[b.id]) ? { title: BADGE_EN[b.id][0], description: BADGE_EN[b.id][1] } : { title: b.title, description: b.description };
export const missionTitle = (m, lang) => (lang === 'en' && MISSION_EN[m.id]) || m.title;
