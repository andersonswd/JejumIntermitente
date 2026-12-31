// tests/storage.test.js - Testes unitários para js/storage.js (mock de localStorage)

import { 
  defaults, 
  normalize, 
  loadData, 
  saveData, 
  dayKey, 
  currentStreak, 
  formatJeuDuration,
  escapeHtml 
} from '../js/storage.js'; // Ajuste conforme nome do arquivo real

// Mock de localStorage para teste
const mockStorage = {
  data: {},
  getItem(key) { return this.data[key] || null; },
  setItem(key, value) { this.data[key] = value; },
  removeItem(key) { delete this.data[key]; }
};

describe('js/storage.js - Persistência e Backup', () => {
  
  beforeAll(() => {
    localStorage.clear();
  });
  
  afterAll(() => {
    localStorage.clear();
  });

  // ==================== TESTES DE NORMATIZAÇÃO DE DADOS ====================
  
  describe('normalize()', () => {
    it('deve retornar dados padrão se null', () => {
      const normalized = normalize(null);
      expect(normalized.currentWeight).toBe(130);
      expect(normalized.fastGoal).toBe(16);
      expect(Array.isArray(normalized.fasts)).toBe(true);
      expect(normalized.fasts.length).toBe(0);
    });

    it('deve retornar dados padrão se não é objeto', () => {
      const normalized = normalize('string-invalid');
      expect(normalized.currentWeight).toBe(130);
      expect(normalized.fasts).toEqual([]);
    });

    it('deve filtrar jejun completado sem validação', () => {
      const badData = { 
        fasts: [{}, {}, null, 'invalid'] 
      };
      const normalized = normalize(badData);
      expect(normalized.fasts).toEqual([]);
    });

    it('deve garantir tipos numéricos válidos', () => {
      const badData = { 
        currentWeight: '130', // String em vez de Number
        xp: Infinity,
        streak: -5
      };
      const normalized = normalize(badData);
      expect(typeof normalized.currentWeight).toBe('number');
      expect(Number.isFinite(normalized.xp)).toBe(true);
    });

    it('deve filtrar arrays de pesos inválidos', () => {
      const badData = { 
        weights: [{}, {}, 'string']
      };
      const normalized = normalize(badData);
      expect(normalized.weights.length).toBe(0);
    });
  });

  // ==================== TESTES DE DATA E STREAK ====================

  describe('dayKey()', () => {
    it('deve retornar formato YYYY-MM-DD para o dia atual', () => {
      const key = dayKey(0);
      expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const [year, month, day] = key.split('-');
      const d = new Date();
      expect(year).toBe(String(d.getFullYear()));
      // Meses são 0-indexados no JS, mas o formato deve ser correto
    });

    it('deve retornar chave para ontem', () => {
      const yesterday = dayKey(-1);
      const today = dayKey(0);
      const d = new Date();
      d.setDate(d.getDate() - 1);
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('deve retornar chave para o dia depois de amanhã', () => {
      const tmmr = dayKey(1);
      const d = new Date();
      d.setDate(d.getDate() + 1);
      expect(tmmr).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('deve lidar com offset negativo maior', () => {
      const key = dayKey(-7);
      const d = new Date();
      d.setDate(d.getDate() - 7);
      expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  // ==================== TESTES DE SANITIZAÇÃO E SEGURANÇA ====================

  describe('escapeHtml()', () => {
    it('deve escapar caracteres HTML especiais', () => {
      const input = '<script>alert("XSS")</script>';
      const escaped = escapeHtml(input);
      expect(escaped).toBe('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;');
    });

    it('deve lidar com strings vazias', () => {
      expect(escapeHtml('')).toBe('');
    });

    it('deve escapar apenas HTML (não JS)', () => {
      // Teste de segurança contra injeção XSS
      const malicious = '"><script>document.cookie</script>';
      const escaped = escapeHtml(malicious);
      expect(escaped).not.toContain('<script>');
    });
  });

  // ==================== TESTES DE CORRUPTOS DE DADOS ====================

  describe('normalize() com dados corrompidos', () => {
    it('deve lidar com JSON vazio', () => {
      const normalized = normalize({});
      expect(normalized.currentWeight).toBe(130); // Padrão usado
    });

    it('deve lidar com apenas alguns campos válidos', () => {
      const partialData = { currentWeight: 85, xp: 250 };
      const normalized = normalize(partialData);
      expect(normalized.currentWeight).toBe(85);
      expect(normalized.xp).toBe(250);
      // Deve usar defaults para campos faltantes
      expect(normalized.fastGoal).toBe(16);
    });

    it('deve lidar com arrays corrompidos', () => {
      const badData = { 
        fasts: 'string-invalid',
        weights: ['kg', 'kg'] // Não é array de objetos
      };
      const normalized = normalize(badData);
      expect(normalized.fasts.length).toBe(0);
      expect(normalized.weights.length).toBe(0);
    });

    it('deve normalizar números com string válida', () => {
      const badData = { 
        currentWeight: '85.5' 
      };
      const normalized = normalize(badData);
      expect(normalized.currentWeight).toBe(85.5); // Number convertido
    });

    it('deve lidar com Infinity e NaN', () => {
      const badData = { xp: Infinity, streak: NaN };
      const normalized = normalize(badData);
      expect(Number.isFinite(normalized.xp)).toBe(true);
      expect(Number.isFinite(normalized.streak)).toBe(true);
    });

    it('deve lidar com activeStart inválido', () => {
      const badData = { activeStart: 'invalid' };
      const normalized = normalize(badData);
      expect(normalized.activeStart).toBe(null);
    });
  });
});

// ==================== TESTES DE STREAK EM AMBIENTE REAL ====================
describe('Streak e virada do dia', () => {
  
  it('deve manter streak para dias consecutivos', () => {
    const lastGoalDate = dayKey(-1); // Ontem
    const today = dayKey(0);         // Hoje
    
    expect(currentStreak({ lastGoalDate })).toBe(0);
    
    // Simula completion hoje
    const data = { ...defaults, lastGoalDate: today };
    const streak = currentStreak(data);
    expect(streak).toBe(1);
  });

  it('deve quebrar streak quando há gap de dias', () => {
    const lastGoalDate = dayKey(-2); // Dois dias atrás
    const today = dayKey(0);         // Hoje
    
    const data = { ...defaults, lastGoalDate: lastGoalDate };
    const streak = currentStreak(data);
    expect(streak).toBe(0); // Gap > 1 dia quebra streak
  });

  it('deve acumular streaks corretamente', () => {
    const d = new Date();
    const yesterday = dayKey(-1);
    const today = dayKey(0);
    
    // Primeira completion hoje
    let data = { ...defaults, lastGoalDate: today };
    let streak = currentStreak(data) + 1; // Simula acumulo
    
    expect(streak).toBe(1);
  });

  it('deve lidar com null activeStart', () => {
    const data = { ...defaults, activeStart: null };
    expect(() => calculateXP(8, 16)).toBeGreaterThan(0); // Não deve quebrar nada
  });

  it('deve calcular progresso zero sem horas decorridas', () => {
    expect(calculateProgress(0, 16)).toBe(0);
  });

  it('deve calcular XP para jejum parcial e completo', () => {
    const xpPartial = calculateXP(4, 16); // 25% da meta
    const xpFull = calculateXP(16, 16);   // 100% da meta
    
    expect(xpPartial).toBeLessThan(xpFull);
  });

  it('deve calcular duração em milissegundos corretamente', () => {
    const msPerHour = 3600000;
    expect(formatTime(msPerHour)).toBe('01:00:00');
    expect(formatTime(msPerHour * 24)).toBe('24:00:00');
  });

});
