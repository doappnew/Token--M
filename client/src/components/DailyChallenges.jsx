import React, { useEffect, useState } from 'react';
import { challengesFor, secondsToReset } from '../../../shared/challenges.js';
import { useLang } from '../i18n.js';

const fmt = (s) => `${String(Math.floor(s / 3600)).padStart(2, '0')} h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')} min`;

// Espace « Défis du jour » de l'accueil : une carte par défi, avec le temps restant.
export default function DailyChallenges({ onChoose, only }) {
  const { tr } = useLang();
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
        <span className="dc-timer" aria-label={tr(`Temps restant : ${fmt(left)}`, `Time left: ${fmt(left)}`)}>⏳ {fmt(left)}</span>
      </div>
      <div className="dc-row">
        {list.filter((c) => !only || c.game === only).map((c) => (
          <article key={c.id} className={`dc-card ${c.kind}${c.live ? ' live' : ''}`}>
            <span className="dc-shine" aria-hidden="true" />
            <div className="dc-top">
              <span className="dc-ic" aria-hidden="true">{c.icon}</span>
              <em>{c.kind === 'seuil' ? tr('Objectif', 'Goal') : tr('Classement', 'Ranking')}</em>
            </div>
            <h3>{tr(c.title, c.en?.title)}</h3>
            <p>{tr(c.goal, c.en?.goal)}</p>
            <div className="dc-rew">{tr(c.reward, c.en?.reward)}</div>
            {c.live
              ? <button className="gold-btn dc-btn" onClick={() => onChoose(c.game, c.id)}>{tr('Relever le défi ▶', 'Take the challenge ▶')}</button>
              : <button className="ghost-btn dc-btn" disabled>{tr('Bientôt jouable', 'Playable soon')}</button>}
          </article>
        ))}
      </div>
      <small className="dc-note">{tr('Pièces, points et badges sont virtuels, sans valeur monétaire.', 'Coins, points and badges are virtual, with no monetary value.')}</small>
    </section>
  );
}
