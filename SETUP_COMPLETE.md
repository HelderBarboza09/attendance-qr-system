# ✅ Setup Completo - Sistema de Chamada UFPI

## 🎉 Status: Pronto para Usar!

**Data**: 2 de Fevereiro de 2026
**Projeto**: chamada-qr-code (Firebase)
**Status**: ✅ Totalmente Configurado

---

## ✅ O que foi configurado

- [x] **Firebase Service Account Key** - Instalado
- [x] **Variáveis de Ambiente** - Configuradas
- [x] **Dependências** - Instaladas (565 packages)
- [x] **TypeScript** - Compilando sem erros
- [x] **Backend** - Pronto para rodar
- [x] **Frontend** - Pronto para rodar
- [x] **Firestore** - Estrutura definida

---

## 🚀 Como Rodar o Sistema

### Passo 1: Criar Collections no Firestore (5 minutos)

Acesse https://console.firebase.google.com/project/chamada-qr-code/firestore

Crie estas 4 coleções (deixe em branco, serão preenchidas automaticamente):

1. **users**
2. **sessions**
3. **attendance**
4. **classRooms** - Adicione um documento de exemplo:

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

### Passo 2: Executar Backend

```bash
cd src/backend
npm run dev
```

✅ Aguarde a mensagem:
```
✅ Server running on http://localhost:3000
📦 WebSocket ready for real-time updates
```

### Passo 3: Executar Frontend (em outro terminal)

```bash
cd src/frontend
npm run dev
```

✅ Aguarde a mensagem:
```
  VITE v5.4.21  ready in 123 ms
  ➜  Local:   http://localhost:5173/
```

### Passo 4: Acessar o App

Abra em seu navegador: **http://localhost:5173**

---

## 🧪 Fluxo de Teste Completo

### Como Professor

1. **Login**
   - Clique em "Entrar com Google"
   - Use um email @ufpi.edu.br (ex: seu.nome@ufpi.edu.br)
   - Autentique

2. **Registre-se**
   - Nome: Seu Nome
   - Tipo: **Professor**
   - Departamento: Engenharia de Computação (opcional)
   - Clique "Completar Registro"

3. **Crie uma Aula**
   - Você está no Dashboard
   - Clique "▶️ Iniciar Aula"
   - Digite um ID de sala (ex: "sala-101")
   - Clique "Criar Sessão"

4. **Veja o QR Code**
   - QR code aparece na tela
   - Contador regressivo: 60s
   - Renova automaticamente a cada 20s

5. **Gerencie a Aula**
   - Botão "Alternar para SAIDA" - muda tipo de QR
   - Lista em tempo real mostrando alunos
   - Botão "Finalizar Aula" - encerra

### Como Aluno

1. **Login**
   - Clique em "Entrar com Google"
   - Use outro email @ufpi.edu.br
   - Autentique

2. **Registre-se**
   - Nome: Seu Nome
   - Tipo: **Aluno**
   - Clique "Completar Registro"

3. **Ative Permissões**
   - Câmera: Clique "Permitir" quando pedir
   - Localização: Clique "Permitir" quando pedir

4. **Escaneie o QR Code**
   - Aponte a câmera para o QR do professor
   - Detecção automática
   - ✅ Mensagem: "Presença registrada!"

5. **Veja Seu Histórico**
   - Clique na aba "📋 Histórico"
   - Veja todos seus registros
   - Data e hora de cada presença

---

## 🔍 Verificações Importantes

### Health Check (Backend)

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

### Verificar Firestore

1. Abra Firebase Console
2. Vá para Firestore Database
3. Verifique se aparecem dados em:
   - `users` (após login)
   - `sessions` (após criar aula)
   - `attendance` (após escanear QR)

### Verificar WebSocket

No Console do Navegador (F12 → Network → WS):
- Procure por `localhost:3000`
- Status: `Connected` ✅

---

## 🎯 Checklist de Validação

### Autenticação
- [ ] Login com @ufpi.edu.br funciona
- [ ] Mensagem "Use seu email UFPI" ao usar outro domínio
- [ ] Registro com role "Professor" funciona
- [ ] Registro com role "Aluno" funciona
- [ ] Logout funciona

### QR Code
- [ ] QR code exibe com sucesso
- [ ] Countdown de 60s aparece
- [ ] Renova a cada 20 segundos (timestamp muda)
- [ ] Tipo (ENTRADA/SAIDA) exibe corretamente

### Scanner (Aluno)
- [ ] Câmera ativa com sucesso
- [ ] Localização obtida com sucesso
- [ ] Scanner detecta QR code
- [ ] Presença registrada com sucesso
- [ ] Mensagem de erro se longe da sala

### Dashboard (Professor)
- [ ] QR code exibe em tempo real
- [ ] Lista de alunos atualiza em tempo real
- [ ] Contador de entrada/saída correto
- [ ] Alternar tipo de QR funciona
- [ ] Finalizar aula funciona

### Segurança
- [ ] QR expirado não funciona (> 1 min)
- [ ] QR reutilizado recebe erro
- [ ] Aluno longe (> 50m) recebe acesso negado
- [ ] Assinatura HMAC valida QR code

---

## 📋 Variáveis de Ambiente

### Backend (.env)
```
PORT=3000
FIREBASE_PROJECT_ID=chamada-qr-code
FIREBASE_PRIVATE_KEY=<chave privada>
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@chamada-qr-code.iam.gserviceaccount.com
QR_SECRET=seu-segredo-hmac-256
```

### Frontend (src/frontend/.env)
```
VITE_FIREBASE_PROJECT_ID=chamada-qr-code
VITE_FIREBASE_API_KEY=<chave API>
VITE_API_URL=http://localhost:3000
```

---

## 🆘 Troubleshooting Rápido

### "Port 3000 already in use"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3000
kill -9 <PID>
```

### "Firebase credentials missing"
```bash
# Verificar se arquivo existe
ls -la serviceAccountKey.json

# Verificar .env contém credenciais
cat .env | grep FIREBASE
```

### "QR Code não aparece"
1. Verificar Console do navegador (F12)
2. Verificar Network tab para erros
3. Verificar se backend está rodando
4. Verificar se WS está conectado

### "Câmera/Localização não funciona"
1. Verificar permissões do navegador
2. Usar HTTPS em produção
3. Testar em modo incógnito
4. Verificar se site está em http://localhost

---

## 📊 Estrutura de Dados

Quando um aluno escaneia um QR, é salvo em Firestore:

```json
{
  "collection": "attendance",
  "document": {
    "sessionId": "abc123...",
    "studentId": "xyz789...",
    "type": "entrada",
    "timestamp": "2026-02-02T21:30:00Z",
    "location": {
      "latitude": -5.089155,
      "longitude": -42.802260
    },
    "verified": true
  }
}
```

---

## 📝 Arquivo de Configuração

| Arquivo | Status | Descrição |
|---------|--------|-----------|
| `serviceAccountKey.json` | ✅ Configurado | Credenciais Firebase |
| `.env` | ✅ Configurado | Variáveis backend |
| `src/frontend/.env` | ✅ Configurado | Variáveis frontend |
| `src/backend/package.json` | ✅ Instalado | Dependências |
| `src/frontend/package.json` | ✅ Instalado | Dependências |

---

## 🎓 Documentação Disponível

- `README.md` - Guia geral do projeto
- `QUICK_START.md` - Setup inicial
- `IMPLEMENTATION_SUMMARY.md` - Detalhes técnicos
- `FILE_MANIFEST.md` - Lista de todos os arquivos

---

## 🚀 Próximos Passos (Opcional)

### Deploy para Produção
1. Backend: Firebase Functions ou Heroku
2. Frontend: Firebase Hosting
3. Database: Firestore (já ativo)

### Melhorias Futuras
1. Dashboard com relatórios
2. Exportar dados para CSV/Excel
3. Sincronização com sistema de notas
4. Notificações via email
5. Mobile app nativa

---

## 📞 Suporte

Se encontrar problemas:

1. **Verificar logs do terminal**
   ```bash
   # Backend logs
   npm run dev --workspace=src/backend

   # Frontend logs
   npm run dev --workspace=src/frontend
   ```

2. **Verificar DevTools (F12)**
   - Console para erros JavaScript
   - Network para erros de API
   - Application para localStorage

3. **Verificar Firebase Console**
   - Firestore Database
   - Authentication
   - Logs/Errors

---

## ✨ Pronto para Usar!

Seu sistema de chamada está **100% configurado e pronto para usar**.

**Comande agora:**
```bash
# Terminal 1
cd src/backend && npm run dev

# Terminal 2
cd src/frontend && npm run dev

# Browser
http://localhost:5173
```

---

**Sistema de Chamada UFPI v1.0** 🎓
**Desenvolvido com ❤️ para controle inteligente de presença**
