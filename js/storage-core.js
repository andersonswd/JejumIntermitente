// js/storage-core.js - Centraliza Lógica de Dados e Persistência

export const STORAGE_KEY = 'projeto-italia-v01';

/** Configurações Padrão */
export const defaults = {
  currentWeight: 130, goalWeight: 100, fastGoal: 16, tripDate: '', 
  activeStart: null, fasts: [], weights: [], xp: 0, streak: 0, lastGoalDate: null
};

/** Chave do dia YYYY-MM-DD */
export function dayKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

/** Segurança XSS */
export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Salvar no localStorage */
export function saveData(data) {
  const parsed = validateDateTimeFields({ ...data });
  const normalized = normalizeData(parsed);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
}

/** Carregar do localStorage */
export function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? normalizeData(JSON.parse(raw)) : normalizeData(null);
}

/** Normaliza dados vindos do localStorage */
export function normalizeData(input) {
  const raw = input && typeof input === 'object' ? input : {};
  const d = { ...defaults, fasts: [], weights: [] };
  
  if (typeof raw.tripDate === 'string') d.tripDate = raw.tripDate;
  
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
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.lastGoalDate)) {
    d.lastGoalDate = raw.lastGoalDate;
  } else if (raw.lastGoalDate) {
    try { 
      const parsed = new Date(raw.lastGoalDate); 
      d.lastGoalDate = isNaN(parsed.getTime()) ? null : `${parsed.getFullYear()}-${String(parsed.getMonth()+1).padStart(2,'0')}-${String(parsed.getDate()).padStart(2,'0')}`;
    } catch { d.lastGoalDate = null; }
  }

  return d;
}

/** Mostrar Toast */
export function showToast(msg, duration = 2600) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.style.display = 'block';
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toastEl.style.display = 'none', duration);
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

/** Importar dados do arquivo JSON */
export function importBackupData(fileContent) {
  try {
    const parsed = JSON.parse(fileContent);
    const clean = parseBackupData(parsed);
    if (!clean) return false;
    
    const normalized = normalizeData(clean);
    saveData(normalized);
    return true;
  } catch (e) {
    console.error('Erro ao importar:', e);
    return false;
  }
}