import React, { useState } from 'react';
import { Board, State, useApi } from '../components/ui.jsx';
import { useLang } from '../i18n.js';

const TABS = [
  { id: 'all', fr: 'Global', en: 'Global', period: 'all' },
  { id: 'week', fr: 'Hebdomadaire', en: 'Weekly', period: 'week' },
  { id: 'friends', fr: 'Amis', en: 'Friends', soon: true },
  { id: 'country', fr: 'Pays', en: 'Country', soon: true },
];

export default function Rankings({ token }) {
  const { tr } = useLang();
  const [tab, setTab] = useState('all');
  const t = TABS.find((x) => x.id === tab);
  const { data, error, loading, reload } = useApi(t.period ? `/api/game/leaderboard?period=${t.period}` : '/api/game/leaderboard?period=all', token);

  return (
    <section className="content-page">
      <div className="page-heading"><span className="eyebrow">{tr('MES PERFORMANCES', 'MY PERFORMANCE')}</span><h1>{tr('Classements', 'Leaderboards')}</h1><p>{tr('Classement par XP gagnée. Les XP sont plafonnées à 600 par jour pour garder le jeu équitable.', 'Ranked by XP earned. XP is capped at 600 per day to keep the game fair.')}</p></div>
      <div className="panel">
        <div className="tab-row" role="tablist">
          {TABS.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'selected' : ''} disabled={x.soon} onClick={() => setTab(x.id)}>
              {tr(x.fr, x.en)}{x.soon && <small> · {tr('bientôt', 'soon')}</small>}
            </button>
          ))}
        </div>
        <State loading={loading} error={error} onRetry={reload}>
          <Board players={data?.players} empty={tab === 'week' ? tr('Personne n’a encore gagné d’XP cette semaine.', 'Nobody has earned XP this week yet.') : undefined} />
        </State>
      </div>
    </section>
  );
}
