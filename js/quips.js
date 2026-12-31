// js/quips.js - Mensagens de incentivo e encorajamento (sem dependências)

/**
 * Retorna mensagem de quip baseada em horas decorridas
 * @param {number} hours - Horas do jejum atual
 */
export function getQuip(hours) {
  return quipMessages.reduce((atual, [h, texto]) => (hours >= h ? texto : atual), quipMessages[0][1]);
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
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

/**
 * Formata peso com casa decimal e formatação brasileira (ex: "75.5 kg")
 */
export function formatWeight(kg) {
  return `${Number(kg).toLocaleString('pt-BR')} kg`;
}

/**
 * Exporta quips como array estático para compatibilidade com código legado
 */
export const quipMessages = [
  [0, 'Missão começou. A geladeira está te observando. 👀'],
  [4, 'Quatro horas. Aquele pão francês já está mandando mensagem.'],
  [8, 'Oito horas! Fiscal da despensa em serviço.'],
  [12, 'Doze horas. Respeito, campeão. Beba água e se escute.'],
  [16, 'Dezesseis horas! A lasanha reconhece sua autoridade. 🇮🇹'],
  [20, 'Vinte horas. Sem heroísmo: se não estiver bem, encerre.']
];

