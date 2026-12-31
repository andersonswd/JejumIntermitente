// tests/logic.test.js - Testes unitários para js/logic.js

import { 
  formatTime, 
  calculateDuration, 
  calculateXP, 
  calculateProgress, 
  calculateStreak, 
  goalAchievedToday, 
  getQuipMessage, 
  parseBackupData,
  validateDateTimeFields 
} from '../js/logic.js';

/**
 * Mock simples do localStorage para testes
 */
const mockStorage = {
  data: {},
  getItem(key) { return this.data[key] || null; },
  setItem(key, value) { this.data[key] = value; },
  removeItem(key) { delete this.data[key]; }
};

describe('js/logic.js - Funções Puras', () => {
  
  // ==================== TESTES DE FORMATAGEM E TEMPO ====================
  
  describe('formatTime()', () => {
    it('deve formatar milissegundos para HH:MM:SS', () => {
      expect(formatTime(1000 * 60 * 60 * 2)).toBe('02:00:00');
    });
    
    it('deve lidar com zero milissegundos', () => {
      expect(formatTime(0)).toBe('00:00:00');
    });
    
    it('deve formatar horas com uma casa decimal no formato HH:MM:SS', () => {
      // 3 horas = 10800 segundos
      expect(formatTime(10800000)).toBe('03:00:00');
    });
    
    it('deve lidar com valores muito grandes', () => {
      expect(formatTime(1000 * 60 * 60 * 24 * 3)).toBe('72:00:00'); // 3 dias
    });
  });

  // ==================== TESTES DE DURAÇÃO ====================

  describe('calculateDuration()', () => {
    it('deve calcular a diferença entre dois timestamps', () => {
      const start = Date.now() - (1000 * 60 * 30); // 30 min atrás
      const duration = calculateDuration(start, Date.now());
      expect(duration).toBeGreaterThan(179999); // Mínimo 29 min e 59 segs
    });

    it('deve retornar zero se start > end', () => {
      expect(calculateDuration(Date.now(), Date.now() - 1000)).toBe(0);
    });
    
    it('deve funcionar com objetos Date', () => {
      const d1 = new Date('2024-01-01T10:00:00Z');
      const d2 = new Date('2024-01-01T15:30:00Z');
      expect(calculateDuration(d1, d2)).toBe(19800000); // 5h 30min
    });
  });

  // ==================== TESTES DE XP ====================

  describe('calculateXP()', () => {
    it('deve calcular XP baseado em proporção da meta', () => {
      const xp = calculateXP(8, 16);
      expect(xp).toBeGreaterThan(0);
      expect(xp).toBeLessThan(calculateXP(16, 16)); // Completar a meta deve dar mais XP
    });

    it('deve garantir mínimo de XP mesmo com jejum curto', () => {
      const xp = calculateXP(0.5, 16);
      expect(xp).toBeGreaterThan(4); // Mínimo garantido
    });
    
    it('deve calcular XP máximo quando meta é atingida', () => {
      const xp = calculateXP(16, 16);
      const maxXP = Math.round(16 * 5);
      expect(xp).toBe(maxXP); // Deveria dar ~80 XP para 16h com ratio 1.0
    });
  });

  // ==================== TESTES DE PROGRESSO ====================

  describe('calculateProgress()', () => {
    it('deve retornar 0% sem horas decorridas', () => {
      expect(calculateProgress(0, 16)).toBe(0);
    });
    
    it('deve calcular progresso linear', () => {
      const progress = calculateProgress(4, 16); // 4/16 = 25%
      expect(progress).toBeCloseTo(25);
    });

    it('deve retornar máximo de 100% mesmo com horas > meta', () => {
      const progress = calculateProgress(30, 16); // 30h é muito além da meta
      expect(progress).toBe(100);
    });
  });

  // ==================== TESTES DE STREAK ====================

  describe('calculateStreak()', () => {
    it('deve retornar 1 dia para completion dentro de 24 horas', () => {
      const last = new Date();
      last.setHours(last.getHours() - 1); // 1 hora atrás
      
      const streak = calculateStreak(last, new Date());
      expect(streak).toBe(1);
    });

    it('deve retornar 0 dias para completion há mais de 48 horas', () => {
      const last = new Date();
      last.setDate(last.getDate() - 2); // 2 dias atrás
      
      const streak = calculateStreak(last, new Date());
      expect(streak).toBe(0);
    });
    
    it('deve lidar com data null e retornar 0', () => {
      expect(calculateStreak(null, new Date())).toBe(0);
      expect(calculateStreak(new Date(), null)).toBe(0);
    });
  });

  // ==================== TESTES DE GOAL ACHIEVED ====================

  describe('goalAchievedToday()', () => {
  it('deve retornar false se não houver data de completion', () => {
    expect(goalAchievedToday(null)).toBe(false);
  });

  if (process.env.NODE_ENV === 'test') {
    it.skip('Teste para ambiente testado'); // ← Agora com fechamento correto
  }
});
});
