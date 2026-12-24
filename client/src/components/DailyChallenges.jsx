import React, { useEffect, useState } from 'react';
import { challengesFor, secondsToReset } from '../../../shared/challenges.js';
import { useLang } from '../i18n.js';

const fmt = (s) => `${String(Math.floor(s / 3600)).padStart(2, '0')} h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')} min`;

// Espace « Défis du jour » de l'accueil : une carte par défi, avec le temps restant.
export default function DailyChallenges({ onChoose, only }) {
  const { tr } = useLang();
  const en = (c) => {
    const lv = c.target;
    return ({
      'quiz-seuil': ['Quiz daily challenge', 'At least 8 right answers out of 10', '⚡ Game fuel (QIVA) + 🏅 badge'],
      'quiz-debutant': ['Beginner challenge', '10 easy questions to get started', '🏅 XP ×2'],
      'quiz-intermediaire': ['Intermediate challenge', '10 medium-level questions', '🏅 XP ×2'],
      'quiz-avance': ['Advanced challenge', '10 hard questions', '🏅 XP ×2'],
      'quiz-expert': ['Expert challenge', 'The toughest questions', '🏅 XP ×2'],
      'aqua-seuil': ['Today’s hunt', `Catch ${lv} fish in one game`, '⚡ Game fuel (QIVA) + 🏅 badge'],
      'moto-seuil': ['Today’s race', `Finish level ${lv} with at least 1 life`, '⚡ Game fuel (QIVA)'],
      'moto-classement': ['Champions’ race', 'Best time of the day, same course for everyone', '⚡ Game fuel (QIVA) for the Top 10'],
    })[c.id] || [c.title, c.goal, c.reward];
  };
  const [left, setLeft] = useState(secondsToReset());
  const [list, setList] = useState(() => challengesFor());
  useEffect(() => {
    const t = setInterval(() => { const s = secondsToReset(); setLeft(s); if (s > 86390) setList(challengesFor()); }, 30000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="dc" aria-label={tr('Défis du jour', 'Daily challenges')}>
      <div className="dc-head">
        <h2><span aria-hidden="true">🔥</span> {tr('Défis du jour', 'Daily challenges')}</h2>
        <span className="dc-timer" aria-label={`${tr('Temps restant', 'Time left')} : ${fmt(left)}`}>⏳ {fmt(left)}</span>
      </div>
      <div className="dc-row dcb-list">
        {list.filter((c) => !only || c.game === only).map((c) => (
          <article key={c.id} className={`dcb dcb-${c.id}${c.live ? ' live' : ' soon'}`}>
            <span className="dcb-glow" aria-hidden="true" />
            <span className="dcb-stripes" aria-hidden="true" />
            <span className="dcb-shine" aria-hidden="true" />
            <div className="dcb-medal" aria-hidden="true"><span>{c.icon}</span></div>
            <div className="dcb-main">
              <span className="dcb-ribbon">{c.id === 'quiz-seuil' ? tr('★ DÉFI DU JOUR', '★ DAILY CHALLENGE') : c.kind === 'seuil' ? tr('NIVEAU', 'LEVEL') : tr('CLASSEMENT', 'RANKING')}</span>
              <h3>{tr(c.title, en(c)[0])}</h3>
              <p>{tr(c.goal, en(c)[1])}</p>
              <div className="dcb-rew">{tr(c.reward, en(c)[2])}</div>
            </div>
            {c.live
              ? <button className="dcb-btn" onClick={() => onChoose(c.game, c.id)}>{tr('Relever le défi', 'Take it on')} <b aria-hidden="true">▶</b></button>
              : <button className="dcb-btn off" disabled>{tr('Bientôt', 'Soon')}</button>}
          </article>
        ))}
      </div>
      <small className="dc-note">{tr('Pas de jeu d’argent : les défis du jour donnent de l’essence de jeu (QIVA), jamais d’argent. Points et badges sont virtuels.', 'No gambling: the daily challenges give game fuel (QIVA), never money. Points and badges are virtual.')}</small>
    </section>
  );
}
