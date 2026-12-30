# Projeto Itália — versão 2.0

PWA instalável para Android, com cronômetro de jejum, metas configuráveis, histórico local, XP e mensagens sarcásticas.

## Como testar
1. Extraia o ZIP.
2. Para testar no computador, abra `index.html` no navegador. O cronômetro e os dados funcionam, mas a instalação PWA e o modo offline precisam de HTTPS ou `localhost`.
3. Para instalar no Android, publique os arquivos em um host HTTPS (por exemplo, GitHub Pages).
4. Abra o endereço no Chrome Android e escolha **Instalar app** ou **Adicionar à tela inicial**.

## Privacidade
- Não há analytics, anúncios, login, servidor ou chamadas externas.
- Os dados ficam no armazenamento local do navegador (`localStorage`).
- Limpar os dados do navegador pode apagar o histórico. Faça backup antes de trocar de aparelho.

## Limitações da versão 2.0
- Notificações em segundo plano ainda não implementadas.
- O cronômetro calcula o tempo pela hora do aparelho e continua contando ao reabrir.
- A sequência de dias é uma contagem simples de metas concluídas em dias diferentes; será refinada em versões futuras.
- Este app não oferece orientação médica nem recomenda duração de jejum.

## Mudanças na 2.0
- Corrigidos os erros de sintaxe que impediam o app de funcionar; frases do cronômetro recriadas.
- Corrigidos: primeiro uso, históricos, restaurar backup, sequência de dias e modo offline.
- A primeira pesagem não é mais criada automaticamente.
