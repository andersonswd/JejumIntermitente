// js/quips.js - Mensagens de incentivo e encorajamento

export const quips = [
  [0, 'Missão começou. A geladeira está te observando. 👀'],
  [4, 'Quatro horas. Aquele pão francês já está mandando mensagem.'],
  [8, 'Oito horas! Fiscal da despensa em serviço.'],
  [12, 'Doze horas. Respeito, campeão. Beba água e se escute.'],
  [16, 'Dezesseis horas! A lasanha reconhece sua autoridade. 🇮🇹'],
  [20, 'Vinte horas. Sem heroísmo: se não estiver bem, encerre.']
];

/**
 * Retorna mensagem de quip baseada em horas decorridas
 * @param {number} hours - Horas do jejum atual
 */
export function getQuip(hours) {
  let q = quips[0][1];
  
  for (const [n, t] of quips) {
    if (hours >= n) q = t;
  }
  
  return q;
}

/**
 * Formata duração em horas para texto com gíria de horas plural
 * @param {number} hours - Horas passadas
 */
export function hoursText(hours) {
  return `${hours} ${hours === 1 ? 'hora' : 'horas'}`;
}

/**
 * Formata data e hora em pt-BR padrão brasileiro
 * @param {Date|string} dateObj - Data ISO ou objeto Date
 */
export function dateText(iso) {
  return new Date(iso).toLocaleString('pt-BR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

/**
 * Formata duração de jejum em horas com casa decimal (ex: "15.5 h")
 * @param {number} ms - Milissegundos do jejum
 */
export function formatJeuDuration(ms) {
  const hours = ms / 3600000;
  return `${hours.toFixed(1)} h`;
}

/**
 * Formata peso com casa decimal e formatação brasileira (ex: "75.5 kg")
 */
export function formatWeight(kg) {
  return Number(kg).toLocaleString('pt-BR') + ' kg';
}
