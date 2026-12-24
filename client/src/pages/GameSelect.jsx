import React, { useEffect, useRef } from 'react';
import { GAMES } from '../games.js';
import { Logo, XpBar, LangToggle } from '../components/ui.jsx';
import { useLang } from '../i18n.js';
import { APP_NAME } from '../brand.js';
import DailyChallenges from '../components/DailyChallenges.jsx';

// Média marketing : vidéo courte en boucle (muette) si /assets/promo/<nom>.mp4 existe, sinon image, sinon illustration de secours.
// La vidéo ne joue que lorsqu'elle est visible à l'écran : économie de batterie et de fluidité.
function Promo({ name, fallback, icon, className = '', alt = '', eager = false }) {
  const ref = useRef(null);
  const [mode, setMode] = React.useState('video'); // video -> image -> icon
  const [src, setSrc] = React.useState(`/assets/promo/${name}.webp`);
  useEffect(() => {
    const v = ref.current; if (!v || mode !== 'video') return undefined;
    if (typeof IntersectionObserver !== 'function') { v.play?.().catch(() => {}); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play?.().catch(() => {}); else v.pause?.(); }, { threshold: 0.25 });
    io.observe(v); return () => io.disconnect();
  }, [mode]);
  if (mode === 'icon') return <span className="esp-icon" aria-hidden="true">{icon}</span>;
  if (mode === 'video') {
    return (
      <video ref={ref} className={className} poster={`/assets/promo/${name}.webp`} muted loop playsInline preload={eager ? 'auto' : 'metadata'}
        autoPlay={eager} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} disablePictureInPicture
        onError={() => setMode('image')}>
        <source src={`/assets/promo/${name}.mp4`} type="video/mp4" onError={() => setMode('image')} />
      </video>
    );
  }
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" draggable="false"
    onError={() => { if (fallback && src !== fallback) setSrc(fallback); else setMode('icon'); }} />;
}

// Vidéos du carrousel : la championne et sa coupe d'abord, puis le Quiz. Les vidéos des jeux en pause (aqua, moto) restent dans /assets/promo mais ne sont plus montrées.
const SLIDES = [
  { name: 'hero', label: 'ORQIVANA Quiz', game: 'quiz' },
  { name: 'quiz', label: 'Quiz', game: 'quiz' },
];

// Visuel principal : les quatre vidéos défilent toutes seules, une à la fois (la suivante démarre à la fin de la précédente).
function HeroCarousel({ onChoose }) {
  const { tr } = useLang();
  const [cur, setCur] = React.useState(0);
  const [seen, setSeen] = React.useState(true);
  const box = useRef(null);
  const vids = useRef([]);
  const bad = useRef(new Set());
  const next = React.useCallback((from) => {
    for (let k = 1; k <= SLIDES.length; k += 1) { const n = (from + k) % SLIDES.length; if (!bad.current.has(n)) { setCur(n); return; } }
  }, []);
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function' || !box.current) return undefined;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 });
    io.observe(box.current); return () => io.disconnect();
  }, []);
  useEffect(() => {
    vids.current.forEach((v, i) => { if (!v) return; if (i !== cur || !seen) v.pause(); });
    const v = vids.current[cur];
    if (v && seen) { if (v.ended) v.currentTime = 0; v.play?.().catch(() => {}); }
  }, [cur, seen]);
  const slide = SLIDES[cur];
  const open = () => { if (slide.game) onChoose(slide.game); };
  return (
    <div className="esp-car" ref={box}>
      <div className="esp-car-stage" onClick={open} role={slide.game ? 'button' : undefined} aria-label={slide.game ? `${tr('Jouer à', 'Play')} ${slide.label}` : undefined}>
        {SLIDES.map((sl, i) => (
          <video key={sl.name} ref={(el) => { vids.current[i] = el; }} className={i === cur ? 'on' : ''}
            poster={`/assets/promo/${sl.name}.webp`} muted playsInline preload={i === cur || i === (cur + 1) % SLIDES.length ? 'auto' : 'none'}
            disablePictureInPicture aria-hidden="true"
            onEnded={() => { if (i === cur) next(i); }}
            onError={() => { bad.current.add(i); if (i === cur) next(i); }}>
            <source src={`/assets/promo/${sl.name}.mp4`} type="video/mp4" />
          </video>
        ))}
        <span className="esp-car-label">{slide.label.replace('bêta', tr('bêta', 'beta'))}</span>
      </div>
      <div className="esp-car-dots" role="tablist" aria-label={tr('Choisir une vidéo', 'Choose a video')}>
        {SLIDES.map((sl, i) => <button key={sl.name} role="tab" aria-selected={i === cur} aria-label={sl.label} className={i === cur ? 'on' : ''} onClick={() => setCur(i)} />)}
      </div>
    </div>
  );
}

const CATS = [['culture-generale', 'Culture générale', 'General knowledge'], ['afrique', 'Afrique', 'Africa'], ['sciences-technologies', 'Sciences', 'Science'], ['sport', 'Sport', 'Sport'], ['histoire-civilisations', 'Histoire', 'History'], ['crypto-web3', 'Crypto & Web3', 'Crypto & Web3']];
const STEPS = [
  ['🎮', 'Joue', 'Choisis une catégorie ou le défi du jour, et lance-toi en quelques secondes.', 'Play', 'Pick a category or the daily challenge and start in seconds.'],
  ['🪙', 'Obtiens des points', 'Chaque bonne réponse te rapporte de l’XP, des points et des trophées virtuels.', 'Earn points', 'Every right answer earns you virtual XP, points and trophies.'],
  ['🏆', 'Progresse', 'Monte de niveau, réussis les défis du jour par niveau et grimpe dans le classement.', 'Level up', 'Gain levels, complete the daily challenges by level and climb the ranking.'],
];

// Esplanade d'accueil : une vitrine à faire défiler qui met les jeux en avant.
export default function GameSelect({ player, progress, onChoose, onLogout, onWallet, onAdmin, guest = false, onStart }) {
  const { lang, tr } = useLang();
  const G = (g, k) => (lang === 'en' && g.en?.[k]) || g[k];
  const games = useRef(null);
  const toGames = () => games.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const first = GAMES.find((g) => g.available);
  return (
    <div className="esp">
      <header className="esp-top">
        <Logo />
        <div className="esp-me">
          <LangToggle />
          {guest && <button className="gold-btn esp-login" onClick={onStart}>{tr('Se connecter', 'Log in')}</button>}
          {!guest && <span className="esp-avatar" aria-hidden="true"><img src="/assets/mascotte-orqivana.webp" alt="" draggable="false" /></span>}
          {!guest && <b>{player.username}</b>}
          {onAdmin && <button className="esp-out" onClick={onAdmin} aria-label="Espace administrateur" title="Administrateur">🛡</button>}
          {!guest && onWallet && (
            <button className="esp-out esp-wallet" onClick={onWallet} aria-label={tr('Mon portefeuille', 'My wallet')} title={tr('Mon portefeuille', 'My wallet')}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H17a1 1 0 0 1 1 1v1.5" />
                <rect x="3" y="7.5" width="18" height="12" rx="2.5" />
                <path d="M16.5 13.5h4.5v3h-4.5a1.5 1.5 0 0 1 0-3z" fill="currentColor" />
              </svg>
              <span>{tr('Portefeuille', 'Wallet')}</span>
            </button>
          )}
          {!guest && <button className="esp-out" onClick={onLogout} aria-label="Déconnexion" title="Déconnexion">⏻</button>}
        </div>
      </header>

      <section className="esp-hero">
        <HeroCarousel onChoose={onChoose} />
        <div className="esp-hero-shade" aria-hidden="true" />
        <div className="esp-hero-text">
          <span className="esp-badge">🏆 {tr('LE QUIZ QUI T’APPREND L’AFRIQUE ET LE MONDE', 'THE QUIZ THAT TEACHES YOU AFRICA AND THE WORLD')}</span>
          <h1>{tr(<>Es-tu <span>plus fort</span> que le monde ?</>, <>Are you <span>smarter</span> than the world?</>)}</h1>
          <p>{tr('Un défi gratuit chaque jour. 6 univers, des questions d’histoire africaine, un classement du jour.', 'One free challenge every day. 6 universes, African history questions, a daily leaderboard.')}</p>
          <div className="esp-cta">
            <button className="gold-btn esp-big glow" onClick={() => (guest ? onStart() : first && onChoose(first.id))}>{guest ? tr('▶ Jouer gratuitement', '▶ Play for free') : tr('▶ Jouer maintenant', '▶ Play now')}</button>
            <button className="ghost-btn" onClick={toGames}>{tr('Découvrir ↓', 'Discover ↓')}</button>
          </div>
          <small className="esp-note">{guest ? tr('Connexion avec ton compte Pi · aucun jeu d’argent', 'Sign in with your Pi account · no gambling') : tr('Défi du jour gratuit · aucun jeu d’argent', 'Free daily challenge · no gambling')}</small>
        </div>
      </section>

      {!guest && <section className="esp-card panel">
        <div className="esp-card-id">
          <span className="esp-avatar big" aria-hidden="true"><img src="/assets/mascotte-orqivana.webp" alt="" draggable="false" /></span>
          <div><small>{tr('BIENVENUE', 'WELCOME')}</small><b>{player.username}</b>{progress && <em>{tr('Niveau', 'Level')} {progress.level} · {progress.rank}</em>}</div>
        </div>
        {progress && <XpBar p={progress} />}
        <div className="esp-quick" role="group" aria-label="Accès rapide">
          {GAMES.map((g) => (
            <button key={g.id} className={`esp-chip${g.available ? '' : ' off'}`} disabled={!g.available} onClick={() => onChoose(g.id)}
              aria-label={g.available ? `${tr('Jouer à', 'Play')} ${g.title}` : `${g.title}, ${tr('bientôt disponible', 'coming soon')}`}>
              <span aria-hidden="true">{g.icon}</span><b>{g.title.replace('ORQIVANA ', '')}</b><small>{g.available ? tr('Jouer', 'Play') : tr('Bientôt', 'Soon')}</small>
            </button>
          ))}
        </div>
      </section>}

      {!guest && <DailyChallenges onChoose={onChoose} only="quiz" />}

      <section className="esp-why">
        <h2>{tr('Pourquoi tu vas aimer', 'Why you will love it')}</h2>
        <div className="esp-why-grid">
          <div className="panel"><span aria-hidden="true">🎁</span><h3>{tr('Gratuit chaque jour', 'Free every day')}</h3><p>{tr('Un défi de 10 questions offert, les mêmes pour tous les joueurs.', 'A free 10-question challenge, the same for every player.')}</p></div>
          <div className="panel"><span aria-hidden="true">🌍</span><h3>{tr('Afrique et monde', 'Africa and the world')}</h3><p>{tr('Histoire africaine, sciences, sport, culture et blockchain : on apprend en jouant.', 'African history, science, sport, culture and blockchain: learn while you play.')}</p></div>
          <div className="panel"><span aria-hidden="true">🏆</span><h3>{tr('Classement du jour', 'Daily leaderboard')}</h3><p>{tr('Les 3 meilleurs gagnent des bonus de QIVA et des badges. Le savoir, pas la chance.', 'The top 3 win QIVA bonuses and badges. Knowledge, not luck.')}</p></div>
          <div className="panel"><span aria-hidden="true">⚡</span><h3>{tr('Recharge avec Pi', 'Top up with Pi')}</h3><p>{tr('Le QIVA est l’essence du jeu : 1 question = 1 QIVA. Dès 0,1 π pour une partie.', 'QIVA is the game’s fuel: 1 question = 1 QIVA. From 0.1 π for a game.')}</p></div>
        </div>
      </section>

      <div className="esp-ticker" aria-hidden="true"><div>
        {[0, 1].map((k) => <span key={k}>{tr('★ QUIZ \u00a0•\u00a0 6 CATÉGORIES \u00a0•\u00a0 DÉFI DU JOUR \u00a0•\u00a0 CLASSEMENTS \u00a0•\u00a0 JOUER • APPRENDRE • DÉCOUVRIR \u00a0•\u00a0', '★ QUIZ \u00a0•\u00a0 6 CATEGORIES \u00a0•\u00a0 DAILY CHALLENGE \u00a0•\u00a0 RANKINGS \u00a0•\u00a0 PLAY • LEARN • DISCOVER \u00a0•\u00a0')}</span>)}
      </div></div>

      <section className="esp-games" ref={games}>
        <h2>{tr('Le jeu', 'The game')}</h2>
        {GAMES.map((g, i) => (
          <article key={g.id} className={`esp-game gs-${g.id}${g.available ? '' : ' soon'}${i % 2 ? ' alt' : ''}`}>
            <div className="esp-game-art">
              <Promo name={g.promo} fallback={g.image ? `/assets/${g.image}.webp` : ''} icon={g.icon} alt="" />
              {!g.available && <em className="soon-tag">{tr('Bientôt disponible', 'Coming soon')}</em>}
            </div>
            <div className="esp-game-body">
              <small>{G(g, 'tagline')}</small>
              <h3>{g.title}</h3>
              <p>{G(g, 'text')}</p>
              {g.available
                ? <button className="gold-btn" onClick={() => onChoose(g.id)} aria-label={`${tr('Jouer à', 'Play')} ${g.title}`}>{tr('Jouer ▶', 'Play ▶')}</button>
                : <button className="ghost-btn" disabled>{tr('À venir', 'Soon')}</button>}
            </div>
          </article>
        ))}
      </section>

      <section className="esp-steps">
        <h2>{tr('Comment ça marche', 'How it works')}</h2>
        <div className="esp-steps-grid">
          {STEPS.map(([ic, t, p, te, pe]) => <div className="panel esp-step" key={t}><span aria-hidden="true">{ic}</span><h3>{tr(t, te)}</h3><p>{tr(p, pe)}</p></div>)}
        </div>
      </section>

      <section className="esp-cats">
        <h2>{tr('6 univers de questions', '6 question universes')}</h2>
        <div className="esp-cats-row">
          {CATS.map(([id, label, en]) => <div key={id}><img src={`/assets/${id}.webp`} alt="" loading="lazy" draggable="false" /><span>{tr(label, en)}</span></div>)}
        </div>
      </section>

      <footer className="esp-foot">
        <b>{APP_NAME}</b>
        <span>{tr('JOUER • APPRENDRE • DÉCOUVRIR', 'PLAY • LEARN • DISCOVER')}</span>
        <small>{tr('Pas de jeu d’argent : le QIVA est de l’essence de jeu, achetée en π, qui ne se retire pas. Les défis du jour donnent de l’essence de jeu, pas d’argent. Les points et trophées sont virtuels.', 'No gambling: QIVA is game fuel, bought with π, that cannot be withdrawn. The daily challenges give game fuel, not money. Points and trophies are virtual.')}</small>
        <small><a href="/privacy">{tr('Confidentialité', 'Privacy')}</a> · <a href="/terms">{tr('Conditions d’utilisation', 'Terms of use')}</a></small>
      </footer>
    </div>
  );
}
