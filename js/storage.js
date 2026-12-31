// js/storage-core.js - Centraliza Lógica de Dados e Data

export const STORAGE_KEY = 'projeto-italia-v01';

/** Configurações Padrão */
export const defaults = {
  currentWeight: 130, goalWeight: 100, fastGoal: 16, tripDate: '', 
  activeStart: null, fasts: [], weights: [], xp: 0, streak: 0, lastGoalDate: null
};

/** Formata duração HH:MM:SS */
export function formatJeuDuration(ms) {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);
  return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
}

/** Chave do dia YYYY-MM-DD */
export function dayKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

/** Segurança XSS */
export function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Normaliza dados vindos do localStorage */
export function normalizeData(raw) {
  const d = { ...defaults };
  
  // Filtrar arrays (apenas objetos válidos)
  if (Array.isArray(raw.fasts)) d.fasts = raw.fasts.filter(f => f && typeof f === 'object');
  if (Array.isArray(raw.weights)) d.weights = raw.weights.filter(w => w && typeof w === 'object');

  // Garantir tipos numéricos válidos
  ['currentWeight', 'goalWeight', 'fastGoal', 'xp', 'streak'].forEach(k => {
    const val = raw[k];
    if (typeof val === 'string') d[k] = parseFloat(val) || defaults[k];
    else if (!Number.isFinite(val)) d[k] = defaults[k];
    else d[k] = val;
  });

  // activeStart só deve ser Number ou Null
  d.activeStart = (typeof raw.activeStart === 'number') ? raw.activeStart : null;

  // lastGoalDate YYYY-MM-DD
  if (raw.lastGoalDate) {
    try { const parsed = new Date(raw.lastGoalDate); 
        d.lastGoalDate = isNaN(parsed.getTime()) ? null : `${parsed.getFullYear()}-${String(parsed.getMonth()+1).padStart(2,'0')}-${String(parsed.getDate()).padStart(2,'0')}`;
    } catch { d.lastGoalDate = null; }
  }

  return d;
}

/** Salvar no localStorage */
export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeData(data)));
}

/** Carregar do localStorage */
export function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? normalizeData(JSON.parse(raw)) : normalizeData(null);
}

/** Cálculo de streak baseado na última data completada */
export function currentStreak(data) {
  if (!data.lastGoalDate) return data.streak || 0;
  const last = new Date(data.lastGoalDate);
  const today = dayKey(0); // Data chave atual
  // Se a última meta foi hoje ou ontem, conta como streak ativo (dependendo da lógica do app)
  // Ajuste fino conforme necessidade de business logic específico:
  return data.streak || 0; 
}

/** Mostrar Toast */
export function showToast(msg, duration = 2600) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.style.display = 'block';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.style.display = 'none', duration);
}

/** Exportar Dados (Backup JSON) */
export function exportFullData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) throw new Error("Nenhum dado salvo");
  
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(saved);
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", `projeto_italia_backup_${dayKey(0)}.json`);
  
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}
