# Product Requirements Document (PRD)

## Attendance QR System

**Data:** 2026-02-02
**Versão:** 2.0 (Multi-Class System)
**Status:** Ready for Deployment - Bug Fixes em progresso
**Última atualização:** 2026-02-04 (Excel parsing com hyperlinks + removeAllStudents)

---

## Executive Summary

**Attendance QR System** é um aplicativo web/mobile para automação de chamada em sala de aula. Professores geram um QR code único a cada aula que é exibido no data-show; alunos escaneiam com smartphone (autenticados com email da universidade) para registrar presença. O sistema fornece relatórios em tempo real e histórico de frequência.

**Benefícios:**
- Reduz tempo de chamada de 10-15 min para <2 min
- Elimina possibilidade de "chamada cartorial"
- Gera relatórios automáticos de frequência
- Rastreabilidade completa

---

## Problema & Oportunidade

### Problema Atual

- 📋 Chamada manual é demorada (10-15 minutos por aula)
- ❌ Alunos ausentes podem se passar por presentes (chamada cartorial)
- 📝 Papelada em planilhas/cadernetas (propenso a erros)
- ⏰ Tempo de aula é desperdiçado com chamada
- 📊 Difícil gerar relatórios e análises de frequência

### Oportunidade

- Automatizar chamada com QR code
- Garantir autenticidade (email universidade)
- Armazenar dados digitalmente
- Gerar relatórios em tempo real
- Integrar com sistemas acadêmicos futuros

### Target Users

| User | Motivação | Pain Points |
|------|-----------|------------|
| **Professores** | Economizar tempo de aula | Falta de relatórios, problemas com ausência |
| **Coordenadores** | Rastrear frequência | Dados manuais/incompletos |
| **Alunos** | Comprovar frequência | Confusão com chamadas |

---

## Escopo (MVP v1.0)

### In Scope

✅ Autenticação via Google OAuth
✅ Geração de QR code por aula
✅ Scanner de QR (web responsivo)
✅ Dashboard de presença em tempo real
✅ Relatórios de frequência por disciplina
✅ Histórico de presença por aluno
✅ Validação de email de domínio universitário

### Out of Scope (v2.0+)

❌ Integração com sistema acadêmico
❌ Notificações push
❌ Justificativas de faltas
❌ App nativa iOS/Android
❌ Reconhecimento facial
❌ Suporte multilíngue

---

## Requisitos Funcionais

### RF-1: Autenticação com Domínio UFPI

- [ ] Usuário (professor ou aluno) faz login com Google
- [ ] Sistema aceita APENAS emails @ufpi.edu.br
- [ ] Rejeita emails de outro domínio (@gmail, @hotmail, outros .edu.br)
- [ ] Diferencia role (professor vs aluno) baseado em prefixo ou grupo do Google
- [ ] Mantém sessão ativa por 24 horas
- [ ] Logout desconecta do sistema

**Critério de Sucesso:**
- Login com @ufpi.edu.br funciona
- Login com @gmail.com é rejeitado com mensagem clara
- Login com @outra-universidade.edu.br é rejeitado
- Validação de domínio funciona corretamente
- Sessão persiste ao recarregar página

**Validação de Email:**
```
Aceitar: *.@ufpi.edu.br
Rejeitar: @uol.com.br, @outlook.com, @unesa.edu.br, etc
Mensagem de erro: "Use seu email UFPI (nome@ufpi.edu.br)"
```

---

### RF-2: Gerenciar Disciplinas (Professor)

- [x] Professor cria nova disciplina (nome, código, semestre)
- [x] Professor adiciona lista de alunos (upload Excel com tratamento de hyperlinks)
- [x] Professor edita informações da disciplina
- [x] Professor lista todas suas disciplinas
- [x] Professor remove disciplina (soft delete, não apaga dados)
- [x] Professor remove todos alunos de uma disciplina em massa
- [x] Professor remove aluno individual da disciplina

**Critério de Sucesso:**
- ✅ Criação de disciplina em <1 minuto
- ✅ Upload Excel com até 100+ alunos funciona (incluindo hyperlinks)
- ✅ Alunos adicionados recebem acesso automaticamente
- ✅ Remoção em massa de alunos funciona corretamente
- ✅ Parser Excel trata hyperlinks, rich text e fórmulas

**Melhorias v2.0:**
- Suporte a múltiplas disciplinas por sessão
- Gerenciamento avançado de alunos
- Endpoints RESTful para CRUD de disciplinas

---

### RF-3: Gerar QR Code com Proteção Anti-Fraude

- [ ] Professor clica "Iniciar Aula" → Gera **QR de ENTRADA** (válido por 1 minuto)
- [ ] Professor clica "Finalizar Aula" → Gera **QR de SAÍDA** (válido por 1 minuto)
- [ ] Cada QR é **dinamicamente renovado a cada 20 segundos** (mesmo código visual, timestamp renovado no servidor)
- [ ] QR codifica: `{classId}|{sessionId}|{type}|{timestamp}|{signature}`
- [ ] **QR code é único e não pode ser compartilhado:**
  - QR expirado (>1 min) é rejeitado
  - QR duplicado (mesmo scan 2x) é rejeitado
  - QR fotografado e enviado via WhatsApp/Telegram é inútil pois a foto terá timestamp antigo
- [ ] Professor pode visualizar em tempo real: alunos que entraram vs saíram
- [ ] Aula não pode ser iniciada/finalizada 2x (idempotência)
- [ ] Alunos veem contagem regressiva (⏱️ 45s restantes)

**Proteção contra Fraude:**

| Fraude | Proteção |
|--------|----------|
| Compartilhar QR via WhatsApp | QR expira em 1 min; foto antiga é rejeitada |
| Screenshot e enviar para amigo | Timestamp renovado a cada 20s; foto antiga falha |
| Aluno sair e voltar mais tarde | Scan de entrada registra horário exato; saída obrigatória |
| Múltiplos scans na mesma aula | Sistema detecta duplicatas (mesmo student_id + session_id) |
| Usar VPN/proxy outro IP | IP do scan é registrado para auditoria |

**Critério de Sucesso:**
- QR de entrada aparece exatamente ao clicar "Iniciar"
- QR de saída aparece exatamente ao clicar "Finalizar"
- QR expirado é rejeitado com mensagem: "QR expirado. Peça novo ao professor"
- Screenshot antigo (>20s) é rejeitado: "Código inválido ou expirado"
- Scan duplicado é rejeitado: "Você já registrou presença nesta aula"
- Contagem regressiva é visível (UX clara)
- QR é legível em data-show mesmo com renovação

---

### RF-4: Escanear QR Code (Aluno)

- [ ] Aluno acessa página de scanner (web responsiva)
- [ ] Sistema solicita permissão de câmera
- [ ] Aluno aponta câmera para QR code
- [ ] Sistema detecta e lê código QR
- [ ] Sistema valida QR (pertence a disciplina, não expirado)
- [ ] Sistema registra presença em tempo real
- [ ] Aluno recebe confirmação visual (✓ presença registrada)

**Critério de Sucesso:**
- Scanner funciona em mobile (Chrome, Safari)
- Leitura em <2 segundos
- Validação previne scans duplicados
- Feedback visual é claro

---

### RF-5: Dashboard de Presença em Tempo Real

- [ ] Professor visualiza aula atual (QR ativo)
- [ ] Lista dinâmica de alunos presentes
- [ ] Contador de presentes/ausentes
- [ ] Opção de marcar manualmente (em caso de problema)
- [ ] Opção de finalizar aula (fecha QR)

**Critério de Sucesso:**
- Atualiza em tempo real (<2 seg)
- Interface responsiva
- Funciona em tablet/tela grande

---

### RF-6: Relatórios de Frequência

- [ ] Relatório por disciplina (total de aulas, presentes, taxa %)
- [ ] Relatório por aluno (suas presenças em todas disciplinas)
- [x] Exportar em CSV/Excel
- [ ] Visualizar por período (mês, semestre)
- [ ] Filtrar por aluno ou data

**Critério de Sucesso:**
- ✅ Dados de relatório são precisos
- ✅ Export em Excel abre corretamente
- [ ] Carrega em <3 segundos mesmo com 200+ alunos

---

### RF-7: Histórico

- [ ] Aluno visualiza sua presença em cada aula
- [ ] Professor visualiza histórico completo de uma disciplina
- [ ] Possibilidade de ver detalhes (horário exato do scan, IP)

**Critério de Sucesso:**
- Dados históricos persistem indefinidamente
- Busca funciona rapidamente

---

## Requisitos Não-Funcionais

### RNF-1: Performance

- [ ] Frontend carrega em <2 segundos (cold start)
- [ ] QR scan acontece em <2 segundos
- [ ] Dashboard atualiza em tempo real (<2 seg de latência)
- [ ] Relatório com 200 alunos carrega em <3 seg
- [ ] API responde em <200ms (p95)

### RNF-2: Confiabilidade

- [ ] Sistema disponível 99.5% do tempo
- [ ] Dados de presença nunca são perdidos
- [ ] Sem possibilidade de escanear 2x a mesma aula
- [ ] Funciona offline no frontend (sync quando volta online)

### RNF-3: Segurança

- [ ] Apenas email @universidade.edu.br pode fazer login
- [ ] JWT tokens expiram em 24 horas
- [ ] Aluno não pode ver presenças de outro aluno
- [ ] Professor não pode ver disciplinas de outro professor
- [ ] QR code não codifica dados sensíveis

### RNF-4: Escalabilidade

- [ ] Suporta 200+ alunos simultaneamente
- [ ] Backend escala horizontalmente
- [ ] Database suporta crescimento anual sem degradação

### RNF-5: Usabilidade

- [ ] Interface intuitiva (usuários aprendem em <5 minutos)
- [ ] Funciona em qualquer navegador moderno
- [ ] Suporta mobile (iOS Safari, Android Chrome)
- [ ] Acessibilidade WCAG 2.1 AA

### RNF-6: Manutenibilidade

- [ ] Código TypeScript com type safety
- [ ] Testes unitários (>80% cobertura)
- [ ] Documentação de API (Swagger)
- [ ] Logs estruturados

---

## Critérios de Aceitação

### Ao final de MVP (v1.0):

- ✅ Professor consegue criar disciplina e gerar QR code em <2 min
- ✅ Aluno consegue fazer login e escanear em <30 seg
- ✅ 100 alunos conseguem escanear na mesma aula
- ✅ Relatório de frequência pode ser exportado
- ✅ Não há perda de dados de presença
- ✅ Sistema funciona 99.5% do tempo
- ✅ Documentação completa (usuário + técnica)

---

## Success Metrics

| Métrica | Objetivo | Medição |
|---------|----------|----------|
| Tempo de chamada | Reduzir de 15min para 2min | Cronômetro em teste |
| Taxa de adoção | 80% de professores usando | Surveys |
| Confiabilidade | 99.5% uptime | Monitoring |
| Satisfação | NPS > 50 | Feedback |
| Performance | Load time <2s | Analytics |
| Acurácia | 0 erros de presença | Auditoria de dados |

---

---

## Histórico de Versões

### v2.0 - 2026-02-04 (Multi-Class System)
**Status:** Ready for Deployment

**Novas Features:**
- ✅ Gerenciamento completo de múltiplas disciplinas
- ✅ Importação em massa de alunos via Excel
- ✅ Endpoints para CRUD de disciplinas e matrículas
- ✅ Exportação de relatórios em múltiplas abas (um aluno por aba)
- ✅ Sistema de papéis (professor/aluno)

**Bug Fixes - 2026-02-04:**
- ✅ **Parser Excel:** Agora trata hyperlinks, rich text e fórmulas corretamente
  - Evita retorno de `[object Object]` em células com hyperlinks
  - Suporta múltiplos formatos de ExcelJS
  - Recupera todos os 64 alunos na importação (antes apenas 60)
- ✅ **Remove All Students:** Novo endpoint para limpar alunos em massa
  - DELETE `/api/courses/:courseId/students`
  - Soft-deletes (muda status para 'dropped')
  - Permite re-importar alunos após remoção

**Commits:**
- `1dbb155` - fix: melhorar parsing de Excel com hyperlinks e adicionar removeAllStudents
- `dea3a6b` - feat: add Excel export for attendance reports
- `5409082` - feat(QRDisplay): QR maximizado em tela cheia e timer de 20s

### v1.0 (MVP) - Fevereiro 2026
- ✅ QR generation + scanning
- ✅ Presença em tempo real
- ✅ Relatórios básicos
- ✅ Deploy inicial

### v1.1 - Março 2026 (planejado)
- UX refinements
- Mobile optimization
- Performance tuning
- Bug fixes adicionais

### v2.1+ - Abril+ 2026 (planejado)
- Integração com sistema acadêmico
- Notificações de ausência
- Análise de padrões
- App nativa

---

## Budget & Resources

### MVP Development: 4-6 semanas
- 1 Full Stack Engineer
- 1 UX/UI Designer (part-time)
- 1 QA Engineer (part-time)
- Cloud infrastructure (Firebase, hosting)

### Ongoing Operations: 20h/semana
- Monitoramento
- Bug fixes
- Suporte a usuários
- Melhorias incrementais

---

## Riscos & Mitigação

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|--------|-----------|
| QR code inlegível em data-show | Media | Alto | Testes com projetores reais; modo de espera de pixels |
| Alunos não têm smartphone | Baixa | Alto | Modo alternativo manual; área de empréstimo |
| Integração Google falha | Baixa | Alto | Implementar fallback; suporte 24/7 |
| Banco de dados cai | Baixa | Crítico | Backups diários; réplica em outra região |

---

## Dependências Externas

- 📦 Google OAuth 2.0 (autenticação)
- 📦 Firebase/Supabase (database & hosting)
- 📦 Browser Camera API (QR scanning)

---

## Definições & Terminologia

- **QR Code:** Código QR bidimensional único por aula
- **Session:** Aula ativa com QR code válido
- **Scan:** Leitura do QR code pelo aluno
- **Attendance:** Registro de presença vinculado a scan + sessão
- **Domínio:** Ex: @universidade.edu.br

---

## Assinatura

| Papel | Nome | Data | Assinatura |
|-------|------|------|-----------|
| Product Manager | [Nome] | 2026-02-02 | _____ |
| Tech Lead | [Nome] | 2026-02-02 | _____ |
| Stakeholder | [Coordenador] | 2026-02-02 | _____ |

