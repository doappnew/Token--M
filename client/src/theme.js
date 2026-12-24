// Thème : clair par défaut. ?theme=dark ou ?theme=light dans l'adresse, ou le réglage dans Paramètres, change et mémorise le choix.
import lightCss from './styles.light.css?inline';

const KEY = 'orq_theme';
export function getTheme() {
  try {
    const q = new URLSearchParams(window.location.search).get('theme');
    if (q === 'dark' || q === 'light') localStorage.setItem(KEY, q);
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light';
  } catch { return 'light'; }
}
export function applyTheme() {
  const t = getTheme();
  document.documentElement.dataset.theme = t;
  if (t === 'light' && !document.getElementById('orq-light')) {
    const el = document.createElement('style'); el.id = 'orq-light'; el.textContent = lightCss; document.head.appendChild(el);
  }
  return t;
}
export function switchTheme() {
  try { localStorage.setItem(KEY, getTheme() === 'light' ? 'dark' : 'light'); } catch { /* sans stockage */ }
  window.location.reload();
}
