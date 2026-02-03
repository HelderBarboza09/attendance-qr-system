# 🚀 Quick Start Guide - Sistema de Chamada UFPI

## ✅ Dependencies Installed

Todas as dependências foram instaladas com sucesso!

```
Backend: 14 packages
Frontend: 18 packages
Total: 565 packages
```

## 📋 Próximos Passos

### Passo 1: Configurar Firebase

1. Acesse https://console.firebase.google.com
2. Criar novo projeto (ou usar existente)
3. Ativar **Google Authentication**
4. Configurar domínios autorizados:
   - `localhost:5173` (desenvolvimento)
   - Seu domínio (produção)
5. Criar **Firestore Database**
   - Mode: Test (desenvolvimento)
6. Baixar chave de serviço:
   - Project Settings → Service Accounts
   - Gerar nova chave privada (JSON)
   - Salvar como `serviceAccountKey.json` na **raiz** do projeto

### Passo 2: Configurar .env

```bash
# Na raiz do projeto
cp .env.example .env

# Editar .env com suas credenciais
FIREBASE_PROJECT_ID=seu-projeto-id
FIREBASE_PRIVATE_KEY=sua-chave-privada-aqui
FIREBASE_CLIENT_EMAIL=seu-email@iam.gserviceaccount.com
QR_SECRET=sua-chave-secreta-aqui

# Frontend (src/frontend/.env)
VITE_FIREBASE_API_KEY=sua-api-key
VITE_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-projeto-id
VITE_API_URL=http://localhost:3000
```

### Passo 3: Criar Collections no Firestore

Acesse o Firestore Console e crie estas coleções:

1. **users** (em branco, será preenchido ao registrar)
2. **sessions** (em branco, será preenchido ao criar aula)
3. **attendance** (em branco, será preenchido ao marcar presença)
4. **classRooms** - Criar com documentos de exemplo:

```json
{
  "name": "Sala 101",
  "location": {
    "latitude": -5.089155,
    "longitude": -42.802260
  },
  "radiusMeters": 50,
  "department": "Engenharia de Computação"
}
```

### Passo 4: Executar o Projeto

**Terminal 1 - Backend (API)**
```bash
cd src/backend
npm run dev
```
✅ Servidor em: `http://localhost:3000`
✅ WebSocket pronto para conexões

**Terminal 2 - Frontend (App)**
```bash
cd src/frontend
npm run dev
```
✅ App em: `http://localhost:5173`

### Passo 5: Testar o Sistema

#### Como Professor:
1. Abra `http://localhost:5173`
2. Clique em **"Entrar com Google"**
3. Use seu email @ufpi.edu.br
4. Selecione **"Professor"**
5. Preencha o formulário
6. Clique **"Iniciar Aula"**
7. Veja o QR code em tempo real
8. Escaneie com outro dispositivo

#### Como Aluno:
1. Abra `http://localhost:5173` (outro navegador/dispositivo)
2. Clique em **"Entrar com Google"**
3. Use outro email @ufpi.edu.br
4. Selecione **"Aluno"**
5. Ative **câmera** e **localização**
6. Aponte para o QR code do professor
7. Veja a confirmação de presença

## 🔍 Verificação de Setup

### Backend Health Check
```bash
curl http://localhost:3000/health
```

Resposta esperada:
```json
{
  "status": "OK",
  "timestamp": "2026-02-02T..."
}
```

### Frontend Preview
Abra em seu navegador: `http://localhost:5173`

Você deve ver:
- ✅ Logo "UFPI Chamada"
- ✅ Botão "Entrar com Google"
- ✅ Mensagem sobre email @ufpi.edu.br

## 🐛 Troubleshooting

### "Module not found"
```bash
# Reinstalar dependências
rm -rf node_modules src/*/node_modules
npm install
```

### "Firebase credentials missing"
```bash
# Verificar arquivo .env
cat .env

# Verificar serviceAccountKey.json na raiz
ls serviceAccountKey.json

# Verificar permissões
# O arquivo deve estar na mesma pasta que package.json (raiz)
```

### "Port 3000 already in use"
```bash
# Mudar porta no server.ts ou matar processo
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3000
kill -9 <PID>
```

### "Socket connection failed"
```bash
# Verificar CORS em server.ts
# Confirmar VITE_API_URL em .env
# Verificar firewall/antivírus
```

### "Geolocation not working"
```bash
# Necessário HTTPS em produção
# Desenvolvimento: localhost funciona sem HTTPS
# Ativar manualmente em modo incógnito se necessário
```

## 📊 Estrutura de Dados

### User Registration
```
Email: nome@ufpi.edu.br
Role: professor | student
Name: Nome Completo
Department: Seu Departamento (opcional)
```

### Session Creation
```
Class ID: Identificador da sala (ex: "sala-101")
```

### QR Code
```json
{
  "sessionId": "abc123...",
  "type": "entrada",
  "timestamp": 1706880000000,
  "signature": "hmac-sha256-hash"
}
```

## ✨ Features Principais

### Professor
- ✅ Criar aula com 1 clique
- ✅ Ver QR code em tempo real
- ✅ Alterar ENTRADA/SAÍDA
- ✅ Ver lista de presenças
- ✅ Tela cheia (F11)
- ✅ Finalizar aula

### Aluno
- ✅ Scanner de QR
- ✅ Validação automática
- ✅ Histórico de presença
- ✅ Feedback imediato

### Segurança
- ✅ Login Google (@ufpi.edu.br)
- ✅ QR com assinatura
- ✅ Expiração 1 minuto
- ✅ Validação GPS 50m
- ✅ Replay protection

## 📚 Comandos Úteis

```bash
# Build para produção
npm run build

# Verificar tipos TypeScript
npm run typecheck

# Linting
npm run lint

# Testes
npm test

# Limpar cache
npm cache clean --force
```

## 🎯 Checklist Final

- [ ] Firebase project criado
- [ ] serviceAccountKey.json na raiz
- [ ] .env configurado com credenciais
- [ ] Firestore collections criadas
- [ ] npm install executado com sucesso
- [ ] Backend rodando (npm run dev no src/backend)
- [ ] Frontend rodando (npm run dev no src/frontend)
- [ ] Login com Google funciona
- [ ] QR code exibe corretamente
- [ ] Scanner funciona com câmera
- [ ] Geolocalização ativada
- [ ] Presença registra com sucesso

## 🆘 Suporte

Se encontrar problemas:

1. Verificar logs do terminal
2. Abrir DevTools (F12) no navegador
3. Verificar aba Network para erros de API
4. Verificar Console para erros JavaScript
5. Verificar Firebase Console para dados

## 📖 Documentação Completa

- `README.md` - Guia completo
- `IMPLEMENTATION_SUMMARY.md` - Detalhes técnicos
- `FILE_MANIFEST.md` - Lista de arquivos
- `.env.example` - Variáveis de ambiente

---

**Sistema pronto para usar!** 🎉

Após completar os passos acima, seu sistema de chamada estará funcional e pronto para testes.
