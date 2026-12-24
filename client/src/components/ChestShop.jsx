import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { flushIncomplete } from './Auth.jsx';
import QivaShop from './QivaShop.jsx';
import { useLang } from '../i18n.js';

// Espace d'approvisionnement : le QIVA est l'essence du jeu. Le joueur l'achète en π, puis joue directement avec.
// Plus de « pièces » séparées : un seul solde, le QIVA.
export default function ChestShop({ token, onCoins }) {
  const { lang, tr } = useLang();
  const [bal, setBal] = useState(null);
  const [note, setNote] = useState('');
  const load = () => api('/api/qiva/me', { token }).then((d) => { setBal(d.balance); onCoins?.(d.balance); }).catch(() => {});
  useEffect(() => {
    (async () => {
      const d = await flushIncomplete(token);   // un achat resté en suspens est terminé au retour
      if (d) setNote(tr('Un achat précédent a été terminé.', 'A previous purchase was completed.'));
      load();
    })();
  }, [token]);
  return (
    <section className="cs panel" id="qiva-shop" aria-label={tr('Approvisionnement en QIVA', 'QIVA supply')}>
      <div className="cs-head">
        <h2>{tr('⚡ Essence QIVA', '⚡ QIVA fuel')}</h2>
        {bal !== null && <span className="cs-bal">{tr('Solde', 'Balance')} : <b>{bal.toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR')}</b> QIVA</span>}
      </div>
      <small className="muted">{tr('Le QIVA est l’essence du jeu : tu l’achètes en π, puis tu joues avec. Chaque question coûte 1 QIVA. Le défi du jour est gratuit. Le QIVA n’est ni retirable ni échangeable.', 'QIVA is the game’s fuel: you buy it with π, then play with it. Each question costs 1 QIVA. The daily challenge is free. QIVA cannot be withdrawn or exchanged.')}</small>
      {note && <p className="okmsg">{note}</p>}
      <QivaShop token={token} onChange={load} />
    </section>
  );
}
