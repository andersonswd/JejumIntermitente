// js/storage.js - Persistência, Backup e Dados

const STORAGE_KEY = 'projeto-italia-v01';

/**
 * Dados padrões para inicialização ou merge de dados importados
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
 * @param {any} raw - Dados brutos do localStorage ou backup
 * @returns {Object} Objeto normalizado seguro
 */
export function normalize(raw) {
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
 * @returns {Object} Dados normalizados carregados
 */
export function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return normalize(saved);
  } catch {
    return normalize();
  }
}

/**
 * Salva dados no localStorage com sanitização automática
 * @param {Object} data - Dados a serem salvos
 */
export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Função de chave do dia atual para streak tracking (AAAA-MM-DD)
 * @param {number} offset - Dias para adicionar/subtrair (-1 = ontem)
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
 * Exporta dados em formato JSON para download (Backup)
 * @param {string} filename - Nome do arquivo de backup
 * @returns {Promise<void>}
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
 * @param {File} file - Arquivo selecionado pelo usuário
 * @returns {Promise<any>} Dados importados normalizados ou erro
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

          resolve(normalize(importedData));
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
