// Thème : vert émeraude par défaut. ?theme=emerald | light | dark dans l'adresse change et mémorise le choix (pour comparer).
import lightCss from './styles.light.css?inline';
import emeraldCss from './styles.emerald.css?inline';

const KEY = 'orq_theme';
const CSS = { emerald: emeraldCss, light: lightCss, dark: '' };
export function getTheme() {
  try {
    const q = new URLSearchParams(window.location.search).get('theme');
    if (q && q in CSS) localStorage.setItem(KEY, q);
    const t = localStorage.getItem(KEY);
    return t && t in CSS ? t : 'emerald';
  } catch { return 'emerald'; }
}
export function applyTheme() {
  const t = getTheme();
  document.documentElement.dataset.theme = t;
  if (CSS[t] && !document.getElementById('orq-theme')) {
    const el = document.createElement('style'); el.id = 'orq-theme'; el.textContent = CSS[t]; document.head.appendChild(el);
  }
  return t;
}
