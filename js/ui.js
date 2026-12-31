
// js/ui.js - Interface do usuário
import { 
  defaults as DEFAULTS, saveData, loadData, dayKey, currentStreak, formatJeuDuration, escapeHtml, showToast, exportFullData 
} from './storage-core.js'; // ⚠️ IMPORTANTE: Use o arquivo consolidado acima


// js/ui.js - Interface do usuário, botões e inicialização

import { 
  defaults, 
  saveData, 
  loadData, 
  dayKey, 
  currentStreak, 
  normalize,
  showToast,
  escapeHtml 
} from './storage.js';

import { getQuip, hoursText, dateText } from './quips.js';

const STORAGE_KEY = 'projeto-italia-v01';

// --- Seleção de Elementos da Interface ---
export function selectAllElements() {
  return {
    currentWeight: document.getElementById('currentWeight'),
    goalWeight: document.getElementById('goalWeight'),
    fastGoal: document.getElementById('fastGoal'),
    tripDate: document.getElementById('tripDate'),
    xp: document.getElementById('xp'),
    streak: document.getElementById('streak'),
    weightStat: document.getElementById('weightStat'),
    toGoal: document.getElementById('toGoal'),
    toGoalHelper: document.getElementById('toGoal').nextElementSibling,
    completed: document.getElementById('completed'),
    best: document.getElementById('best'),
    level: document.getElementById('level'),
    achievementText: document.getElementById('achievementText'),
    statusPill: document.getElementById('statusPill'),
    timer: document.getElementById('timer'),
    elapsedLabel: document.getElementById('elapsedLabel'),
    targetLabel: document.getElementById('targetLabel'),
    progress: document.getElementById('progress'),
    quip: document.getElementById('quip'),
    quipSub: document.getElementById('quipSub'),
    startBtn: document.getElementById('startBtn'),
    finishBtn: document.getElementById('finishBtn'),
    resetBtn: document.getElementById('resetBtn'),
    saveSettings: document.getElementById('saveSettings'),
    weighBtn: document.getElementById('weighBtn'),
    fastHistory: document.getElementById('fastHistory'),
    weightHistory: document.getElementById('weightHistory'),
    btnExport: document.getElementById('btnExport'),
    btnImport: document.getElementById('btnImport'),
    fileInput: document.getElementById('fileInput')
  };
}

// --- Funções de Renderização da UI ---

/**
 * Renderiza todas as estatísticas e informações da interface
 */
export function renderUI(data) {
  const el = selectAllElements();
  
  // Atualiza inputs de configuração
  el.currentWeight.value = data.currentWeight;
  el.goalWeight.value = data.goalWeight;
  el.fastGoal.value = String(data.fastGoal);
  el.tripDate.value = data.tripDate || '';
  
  // Renderiza estatísticas principais
  const diff = Number(data.currentWeight) - Number(data.goalWeight);
  
  el.weightStat.textContent = `${Number(data.currentWeight).toLocaleString('pt-BR')} kg`;
  el.xp.textContent = `${data.xp} XP`;
  el.streak.textContent = `${currentStreak(data)} dias`;
  el.completed.textContent = data.fasts.length;
  
  // Calcula e renderiza distância até meta
  el.toGoal.textContent = `${Math.abs(diff).toLocaleString('pt-BR')} kg`;
  el.toGoalHelper.textContent = 
    diff > 0 ? 'Distância até a meta' : 
    (diff < 0 ? 'Abaixo da meta' : 'Meta alcançada');
  
  // Melhor duração de jejum
  const best = data.fasts.reduce((m, f) => Math.max(m, f.duration || 0), 0);
  el.best.textContent = best ? `${(best/3600000).toFixed(1)} h` : '—';
  
  // Nível e conquistas
  const lvl = Math.floor(data.xp/100)+1;
  const names = ['Recruta da Geladeira','Aprendiz do Autocontrole','Fiscal da Despensa','Lenda do Marmitex','Comandante da Itália'];
  el.level.textContent = `Nível ${lvl} — ${names[Math.min(lvl-1,names.length-1)]}`;
  
  const achievedMsg = data.fasts.length 
    ? `Você já concluiu ${data.fasts.length} missão(ões). A geladeira está começando a respeitar você.` 
    : 'Sua primeira missão ainda está esperando. Sem pressão, recruta.';
  el.achievementText.textContent = achievedMsg;
  
  // Status do jejum atual
  el.statusPill.textContent = data.activeStart ? 'JEJUM EM ANDAMENTO' : 'MISSÃO EM PREPARAÇÃO';
  
  // Habilita/desabilita botões conforme estado
  el.startBtn.disabled = !!data.activeStart;
  el.finishBtn.disabled = !data.activeStart;
  el.resetBtn.disabled = !data.activeStart;
}

/**
 * Renderiza histórico de jejuns (últimos 12)
 */
export function renderFastHistory(data) {
  const container = document.getElementById('fastHistory');
  
  if (!data || data.fasts.length === 0) {
    container.innerHTML = '<div class="empty">Nenhum jejum registrado. A lenda ainda está no aquecimento.</div>';
    return;
  }
  
  const fragment = document.createDocumentFragment();
  
  // Itera de trás para frente (mais recente primeiro), máximo 12 itens
  [...data.fasts].reverse().slice(0,12).forEach(f => {
    const d = document.createElement('div');
    d.className = 'entry';
    
    const durLabel = `<b>${escapeHtml(formatJeuDuration(f.duration))}</b>`;
    const dateVal = escapeHtml(dateText(f.end));
    
    d.innerHTML = `${durLabel}<div class="small">${dateVal}</div><div class="small">+${escapeHtml(f.xp)} XP</div>`;
    fragment.appendChild(d);
  });
  
  container.appendChild(fragment);
}

/**
 * Renderiza histórico de pesos (últimos 12)
 */
export function renderWeightHistory(data) {
  const container = document.getElementById('weightHistory');
  
  if (!data || data.weights.length === 0) {
    container.innerHTML = '<div class="empty">Nenhuma pesagem registrada.</div>';
    return;
  }
  
  const fragment = document.createDocumentFragment();
  
  [...data.weights].reverse().slice(0,12).forEach(w => {
    const d = document.createElement('div');
    d.className = 'entry';
    
    const valLabel = `<b>${escapeHtml(formatWeight(w.value))}</b>`;
    const dateVal = escapeHtml(new Date(w.date).toLocaleDateString('pt-BR'));
    
    d.innerHTML = `${valLabel}<div class="small">${dateVal}</div><div class="small">registro local</div>`;
    fragment.appendChild(d);
  });
  
  container.appendChild(fragment);
}

/**
 * Renderiza cronômetro, barra de progresso e quips em tempo real
 */
export function renderTimer(data) {
  const el = selectAllElements();
  
  if (!data.activeStart) {
    el.timer.textContent = '00:00:00';
    el.elapsedLabel.textContent = 'Cronômetro parado';
    el.targetLabel.textContent = `Meta: ${hoursText(data.fastGoal)}`;
    el.progress.style.width = '0%';
    return;
  }
  
  const ms = Date.now() - data.activeStart;
  const h = ms/3600000;
  const percent = Math.min(100, h/data.fastGoal*100);
  
  el.timer.textContent = formatJeuDuration(ms).split(' ')[0]; // Mantém formato do timer original (HH:MM:SS)
  el.elapsedLabel.textContent = `${h.toFixed(1)} h decorridas`;
  el.targetLabel.textContent = `Meta: ${hoursText(data.fastGoal)}`;
  el.progress.style.width = percent + '%';
  el.quip.textContent = getQuip(h);
  
  const sub = h >= data.fastGoal 
    ? "Meta alcançada. Você pode encerrar quando quiser — sem precisar esticar só por pontos." 
    : "Vai no seu ritmo. O objetivo é consistência, não ganhar uma briga com o próprio corpo.";
  el.quipSub.textContent = sub;
}

// --- Event Handlers de Botões e Inputs ---

export function setupEventHandlers() {
  const startBtn = document.getElementById('startBtn');
  const finishBtn = document.getElementById('finishBtn');
  const resetBtn = document.getElementById('resetBtn');
  const saveSettings = document.getElementById('saveSettings');
  const weighBtn = document.getElementById('weighBtn');
  const btnExport = document.getElementById('btnExport');
  const btnImport = document.getElementById('btnImport');
  const fileInput = document.getElementById('fileInput');

  // Botão: Começar Jejum
  startBtn.onclick = () => {
    data.activeStart = Date.now();
    saveData(data);
    renderUI(data);
    renderTimer(data);
    showToast('Missão iniciada. Vai com calma, campeão!');
  };

  // Botão: Encerrar Jejum
  finishBtn.onclick = () => {
    if (!data.activeStart) return;
    const end = Date.now();
    const ms = end - data.activeStart;
    const h = ms/3600000;
    const xp = Math.max(5, Math.round(Math.min(h, data.fastGoal)*5));
    const met = h >= data.fastGoal;
    
    data.fasts.push({ start: data.activeStart, end, duration: ms, xp, met });
    data.xp += xp;
    
    if (met) {
      const day = dayKey();
      if (data.lastGoalDate !== day) {
        data.streak = currentStreak(data) + 1;
        data.lastGoalDate = day;
      }
    }
    
    data.activeStart = null;
    saveData(data);
    renderUI(data);
    renderTimer(data);
    showToast(`Jejum encerrado. +${xp} XP. Mandou bem!`);
  };

  // Botão: Cancelar Jejum (Reset)
  resetBtn.onclick = () => {
    if (confirm('Cancelar este jejum? Ele não será salvo no histórico.')) {
      data.activeStart = null;
      saveData(data);
      renderUI(data);
      renderTimer(data);
      showToast('Missão cancelada. Recomeçar também faz parte.');
    }
  };

  // Botão: Salvar Configurações
  saveSettings.onclick = () => {
    const cw = Number(document.getElementById('currentWeight').value);
    const gw = Number(document.getElementById('goalWeight').value);
    const fg = Number(document.getElementById('fastGoal').value);
    
    if (isNaN(cw) || isNaN(gw) || !(cw > 0 && cw <= 500 && gw > 0 && gw <= 500)) {
      showToast('Informe pesos válidos.');
      return;
    }
    data.currentWeight = cw;
    data.goalWeight = gw;
    data.fastGoal = fg;
    data.tripDate = document.getElementById('tripDate').value;
    saveData(data);
    renderUI(data);
    showToast('Configurações salvas. A geladeira foi notificada. 😂');
  };

  // Botão: Registrar Pesagem de Hoje
  weighBtn.onclick = () => {
    const v = Number(document.getElementById('currentWeight').value);
    if (isNaN(v) || !(v > 0 && v <= 500)) {
      showToast('Informe um peso válido primeiro.');
      return;
    }
    data.currentWeight = v;
    data.weights.push({ value: v, date: new Date().toISOString() });
    saveData(data);
    renderUI(data);
    showToast('Pesagem registrada. Sem drama com a balança.');
  };

  // Botão: Exportar Backup (JSON)
  btnExport.onclick = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "projeto_italia_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast('Backup exportado! Salve este arquivo.');
  };

  // Botão: Importar Backup
  btnImport.onclick = () => fileInput.click();
  
  // Evento de arquivo para importar backup
  fileInput.onchange = handleImport;
}

/**
 * Processa importação de arquivo JSON
 */
function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const importedData = JSON.parse(event.target.result);
      
      // Validação básica de segurança ao importar
      if (!importedData || !importedData.currentWeight || !Array.isArray(importedData.fasts)) throw new Error("Dados inválidos");

      if (confirm('Isso substituirá todos os dados atuais pelos deste arquivo. Você quer continuar?')) {
        data = normalize(importedData);
        saveData(data);
        renderUI(data);
        showToast('Backup restaurado com sucesso!');
      }
    } catch (error) {
      console.error(error);
      showToast('Erro ao importar: Arquivo corrompido ou formato inválido.');
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // permite escolher o mesmo arquivo de novo
}

/**
 * Função principal de inicialização do app (Ponto de entrada)
 */
export function initApp() {
  let data;
  try {
    data = loadData();
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
    data = loadData(); // Tenta novamente em caso de erro
  }

  // Renderiza tudo no carregamento
  renderUI(data);
  renderFastHistory(data);
  renderWeightHistory(data);
  renderTimer(data);
  
  setupEventHandlers();
}

// Inicializa o app automaticamente quando HTML carrega
window.addEventListener('DOMContentLoaded', () => {
  initApp();
});
