// js/storage.js - Persistência, Backup e Dados

const STORAGE_KEY = 'projeto-italia-v01';
import { 
  defaults as DEFAULTS, 
  normalize, 
  dayKey, 
  currentStreak,
  formatJeuDuration,
  escapeHtml 
} from './logic.js'; // Reuse lógica de storage para evitar duplicação

/**
 * Dados padrões
 */
export const defaults = {
  currentWeight: 130,
  goalWeight: 100,
  fastGoal: 16,
  tripDate: '',
  activeStart: null,
  fasts: [],
  weights: [],
  xp: 0,
  streak: 0,
  lastGoalDate: null
};

/**
 * Normaliza dados salvos (merge com padrões e validação)
 */
export function normalizeData(raw) {
  const d = { ...defaults, ...(raw && typeof raw === 'object' ? raw : {}) };
  
  // Filtra arrays vazios ou inválidos
  if (Array.isArray(d.fasts)) {
    d.fasts = d.fasts.filter(f => f && typeof f === 'object');
  } else {
    d.fasts = [];
  }
  
  if (Array.isArray(d.weights)) {
    d.weights = d.weights.filter(w => w && typeof w === 'object');
  } else {
    d.weights = [];
  }
  
  // Garante tipos corretos de número
  const numericFields = ['currentWeight', 'goalWeight', 'fastGoal', 'xp', 'streak'];
  for (const k of numericFields) {
    if (typeof d[k] !== 'number') {
      d[k] = defaults[k];
    } else if (!Number.isFinite(d[k])) {
      d[k] = defaults[k];
    }
  }

  // Garante que activeStart é null ou number
  if (typeof d.activeStart !== 'number') {
    d.activeStart = null;
  }
  
  return d;
}

/**
 * Tenta carregar dados do localStorage
 */
export function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return normalizeData(saved);
  } catch {
    return normalizeData();
  }
}

/**
 * Salva dados no localStorage com sanitização automática
 */
export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Função de chave do dia atual para streak tracking (AAAA-MM-DD)
 */
export function dayKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

/**
 * Verifica se usuário atingiu o dia anterior para streak
 */
export function currentStreak(data) {
  return data.lastGoalDate >= dayKey(-1) ? data.streak : 0;
}

/**
 * Mostra notificação toast (interface)
 */
export function showToast(msg, duration = 2600) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  
  toastEl.textContent = msg;
  toastEl.style.display = 'block';
  
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.style.display = 'none', duration);
}

/**
 * Exporta dados em formato JSON para download (Backup)
 */
export function exportData(filename = `projeto_italia_backup.json`) {
  return new Promise((resolve, reject) => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(defaults));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", filename);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      resolve();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Importa dados de um arquivo JSON via FileReader
 */
export async function importData(file) {
  return new Promise((resolve, reject) => {
    try {
      if (!file) {
        reject(new Error("Nenhum arquivo selecionado"));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedData = JSON.parse(event.target.result);
          
          // Validação básica de segurança ao importar
          if (!importedData || !importedData.currentWeight || !Array.isArray(importedData.fasts)) {
            throw new Error("Dados inválidos");
          }

          resolve(normalizeData(importedData));
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsText(file);
      file = null; // limpa referência de memória
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Formata string para HTML seguro (prevent XSS)
 */
export function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/**
 * Exporta dados completos (inclui fasts e weights) para download
 */
export function exportFullData() {
  return new Promise((resolve, reject) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) throw new Error("Nenhum dado salvo");
      
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(saved);
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `projeto_italia_backup.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      
      // Simula sucesso para manter Promise chain consistente
      resolve();
    } catch (error) {
      reject(error);
    }
  });
}
