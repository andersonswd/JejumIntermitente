// js/logic.js - Funções puras de lógica, sem dependência de DOM ou localStorage

/**
 * Formata duração em milissegundos para formato HH:MM:SS
 * @param {number} ms - Milissegundos total
 * @returns {string} String formatada "HH:MM:SS"
 */
export function formatTime(ms) {
  let seconds = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const minutes = String((seconds % 3600) / 60).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${secs}`;
}

/**
 * Calcula duração entre dois timestamps (start e end)
 * @param {number|Date} start - Timestamp de início ou objeto Date
 * @param {number|Date} end - Timestamp de fim ou objeto Date
 * @returns {number} Milissegundos decorridos
 */
export function calculateDuration(start, end) {
  const startMs = typeof start === 'number' ? start : Date.now(start);
  const endMs = typeof end === 'number' ? end : Date.now(end);
  return Math.max(0, endMs - startMs);
}

/**
 * Calcula XP baseado em horas decorridas e meta de jejum
 * @param {number} hours - Horas já completadas (ex: 16.5)
 * @param {number} goalHours - Meta de jejum configurada (ex: 16)
 * @returns {number} Pontos de XP calculados
 */
export function calculateXP(hours, goalHours) {
  const maxXP = Math.round(goalHours * 5); // 80 XP para 16h
  const minXP = 5; // Mínimo garantido
  
  // XP proporcional: ganha mais XP quanto mais próximo da meta
  const ratio = Math.min(hours, goalHours) / goalHours;
  return Math.max(minXP, Math.round(ratio * maxXP));
}

/**
 * Calcula porcentagem de progresso do jejum atual
 * @param {number} currentHours - Horas decorridas (ex: 8.5)
 * @param {number} goalHours - Meta de jejum (ex: 16)
 * @returns {number} Porcentagem (0-100)
 */
export function calculateProgress(currentHours, goalHours) {
  return Math.min(100, (currentHours / goalHours) * 100);
}

/**
 * Verifica se o streak de dias foi mantido (sem gaps > 48h entre metas completas)
 * @param {Date|String} lastGoalDate - Data da última meta completa
 * @param {Date|String} currentDay - Data atual
 * @returns {number} Dias consecutivos
 */
export function calculateStreak(lastGoalDate, currentDay) {
  if (!lastGoalDate || !currentDay) return 0;
  
  const last = typeof lastGoalDate === 'string' ? new Date(lastGoalDate) : lastGoalDate;
  const now = typeof currentDay === 'string' ? new Date(currentDay) : currentDay;
  
  const diffMs = now - last;
  const daysDiff = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  // Se foi completado há menos de 2 dias e tem intervalo menor que 48h, streak continua
  if (daysDiff === 0 || daysDiff === 1) {
    return 1;
  }
  
  // Se houve gap > 2 dias, o streak é zero
  return 0;
}

/**
 * Verifica se a meta foi atingida com sucesso hoje
 * @param {Date|String} completionDate - Data de conclusão da meta
 * @returns {boolean} True se completou em dia diferente de ontem/hoje
 */
export function goalAchievedToday(completionDate) {
  if (!completionDate) return false;
  
  const comp = typeof completionDate === 'string' ? new Date(completionDate) : completionDate;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  // Meta atingida é completada em data diferente de ontem (streak válido)
  return comp.getTime() > yesterday.getTime();
}

/**
 * Retorna mensagem de quip baseado em horas decorridas
 * @param {number} hours - Horas decorridas do jejum
 * @returns {string} Mensagem sarcástica do cronômetro
 */
export function getQuipMessage(hours) {
  const messages = [
    { hours: 0, text: 'Missão começou. A geladeira está te observando. 👀' },
    { hours: 4, text: 'Quatro horas. Aquele pão francês já está mandando mensagem.' },
    { hours: 8, text: 'Oito horas! Fiscal da despensa em serviço.' },
    { hours: 12, text: 'Doze horas. Respeito, campeão. Beba água e se escute.' },
    { hours: 16, text: 'Dezesseis horas! A lasanha reconhece sua autoridade. 🇮🇹' },
    { hours: 20, text: 'Vinte horas. Sem heroísmo: se não estiver bem, encerre.' }
  ];
  
  for (const { hours: threshold, text } of messages) {
    if (hours >= threshold) return text;
  }
  
  return messages[0].text;
}

/**
 * Extrai informações do JSON de backup (extração segura)
 * @param {Object} data - Dados brutos do localStorage ou arquivo
 * @returns {Object} Dados validados e limpos
 */
export function parseBackupData(data) {
  if (!data || typeof data !== 'object') {
    return null;
  }
  
  // Remove propriedades que não deveriam estar lá para segurança
  const safeKeys = ['currentWeight', 'goalWeight', 'fastGoal', 'xp', 'streak', 'lastGoalDate', 'activeStart'];
  const cleanData = {};
  
  for (const key of safeKeys) {
    if (data[key] !== undefined) {
      cleanData[key] = data[key];
    }
  }
  
  // Processa arrays de jejuns e pesos
  if (Array.isArray(data.fasts)) {
    const cleanedFasts = [];
    for (const fast of data.fasts) {
      if (fast && typeof fast === 'object') {
        const safeFastKeys = ['start', 'end', 'duration', 'xp', 'met'];
        const safeFast = {};
        for (const k of safeFastKeys) {
          if (fast[k] !== undefined) safeFast[k] = fast[k];
        }
        cleanedFasts.push(safeFast);
      }
    }
    cleanData.fasts = cleanedFasts;
  }
  
  if (Array.isArray(data.weights)) {
    const cleanedWeights = [];
    for (const w of data.weights) {
      if (w && typeof w === 'object') {
        const safeWKey = ['value', 'date'];
        const safeW = {};
        for (const k of safeWKey) {
          if (w[k] !== undefined) safeW[k] = w[k];
        }
        cleanedWeights.push(safeW);
      }
    }
    cleanData.weights = cleanedWeights;
  }
  
  return cleanData;
}

/**
 * Valida campos de tempo/data para evitar bugs de zona horária
 * @param {Object} data - Dados a serem validados
 * @returns {Object} Dados com datas formatadas consistentemente
 */
export function validateDateTimeFields(data) {
  if (!data.lastGoalDate || typeof data.lastGoalDate !== 'string') {
    data.lastGoalDate = null;
  } else if (!isNaN(Date.parse(data.lastGoalDate))) {
    // Mantém apenas YYYY-MM-DD para consistência do streak
    const d = new Date(data.lastGoalDate);
    data.lastGoalDate = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  } else {
    data.lastGoalDate = null;
  }
  
  if (!data.activeStart || (typeof data.activeStart === 'number' && isNaN(data.activeStart))) {
    data.activeStart = null;
  }
  
  return data;
}
