# Sistema de Chamada com QR Code - UFPI

Um sistema completo de chamada em sala de aula que utiliza QR codes dinâmicos, autenticação Google restrita ao domínio @ufpi.edu.br, e validação por geolocalização.

## 🎯 Funcionalidades Principais

### Para Professores
- ✅ Criar sessões de aula com um clique
- ✅ Exibir QR code dinâmico que renova a cada 20 segundos
- ✅ Alternar entre modo de ENTRADA e SAÍDA
- ✅ Visualizar presença em tempo real
- ✅ Finalizar aula

### Para Alunos
- ✅ Escanear QR code para marcar presença
- ✅ Validação automática de geolocalização
- ✅ Histórico completo de presenças
- ✅ Feedback imediato

### Segurança
- 🔒 QR codes com assinatura HMAC-SHA256
- 🔒 Expiração de 1 minuto por QR code
- 🔒 Validação de proximidade (raio de 50m)
- 🔒 Prevenção de replay attacks
- 🔒 Autenticação Google restrita a @ufpi.edu.br

## 🚀 Setup Rápido

### Pré-requisitos
- Node.js 18+
- Firebase Project
- npm ou yarn

### Instalação

```bash
cd attendance-qr-system
npm install

# Configure .env
cp .env.example .env

# Terminal 1 - Backend
cd src/backend && npm run dev

# Terminal 2 - Frontend
cd src/frontend && npm run dev
```

Acesse em `http://localhost:5173`

## 🔒 Anti-fraude

- **QR Code**: Assinado HMAC-SHA256, expira 1 minuto
- **Geolocalização**: Validação de proximidade (50m)
- **Replay Protection**: Cache de QR usados
- **Domain**: Apenas @ufpi.edu.br

## 📱 Endpoints

```
POST   /api/auth/verify
POST   /api/auth/register
POST   /api/sessions
GET    /api/sessions/:id/qr
PUT    /api/sessions/:id/finalize
POST   /api/attendance/scan
GET    /api/attendance/:sessionId
```

## 🔄 WebSocket Events

- `join-session`: Conectar ao stream
- `qr-updated`: Novo QR gerado
- `attendance-registered`: Presença registrada

## 🧪 Teste

- [ ] Login @ufpi.edu.br
- [ ] QR renova 20s
- [ ] QR expira 1min
- [ ] Presença por geoloc
- [ ] Dashboard tempo real

---

**Sistema de Chamada UFPI v1.0**
