# 🚀 Instalação e Execução no Windows

## 📋 Pré-requisitos

Antes de começar, você precisa instalar:

### 1. Node.js (versão 18 ou superior)
- Baixe em: https://nodejs.org/
- Escolha a versão LTS (Long Term Support)
- Durante a instalação, marque a opção "Automatically install the necessary tools"

### 2. MySQL ou MariaDB
- **Opção 1 - MySQL**: https://dev.mysql.com/downloads/installer/
- **Opção 2 - MariaDB**: https://mariadb.org/download/
- **Opção 3 - XAMPP** (mais fácil): https://www.apachefriends.org/download.html
  - Inclui MySQL, Apache e phpMyAdmin
  - Recomendado para quem não tem experiência com bancos de dados

## 📦 Instalação

### Passo 1: Extrair o arquivo
1. Extraia o arquivo `openproject-time-manager.zip` em uma pasta de sua escolha
2. Exemplo: `C:\projetos\openproject-time-manager`

### Passo 2: Configurar o Banco de Dados

#### Se usar XAMPP:
1. Abra o XAMPP Control Panel
2. Inicie o MySQL clicando em "Start"
3. Clique em "Admin" para abrir o phpMyAdmin
4. Crie um novo banco de dados chamado `openproject_time_manager`

#### Se usar MySQL direto:
1. Abra o MySQL Workbench ou prompt de comando
2. Execute:
```sql
CREATE DATABASE openproject_time_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Passo 3: Configurar Variáveis de Ambiente

1. Copie o arquivo `.env.example` para `.env`
2. Abra o arquivo `.env` com o Bloco de Notas
3. Configure as seguintes variáveis:

```env
# Banco de Dados
DATABASE_URL=mysql://root:@localhost:3306/openproject_time_manager

# Segurança (gere uma chave aleatória)
JWT_SECRET=sua_chave_secreta_aqui_use_algo_bem_aleatorio

# OAuth (mantenha os valores padrão ou configure seu próprio)
VITE_APP_ID=openproject-time-manager
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im

# Aplicação
VITE_APP_TITLE=OpenProject Time Manager
VITE_APP_LOGO=/logo.png
```

**IMPORTANTE**: Substitua `root:` pela senha do seu MySQL se houver senha configurada.
Exemplo com senha: `mysql://root:minhasenha@localhost:3306/openproject_time_manager`

### Passo 4: Instalar Dependências

1. Abra o **Prompt de Comando** ou **PowerShell** como Administrador
2. Navegue até a pasta do projeto:
```bash
cd C:\projetos\openproject-time-manager
```

3. Instale as dependências:
```bash
npm install -g pnpm
pnpm install
```

Aguarde a instalação (pode demorar alguns minutos).

### Passo 5: Criar as Tabelas no Banco

Execute o comando para criar as tabelas:
```bash
pnpm db:push
```

Você deve ver uma mensagem de sucesso: `[✓] migrations applied successfully!`

## ▶️ Executar a Aplicação

### Modo Desenvolvimento (Recomendado para testes)

1. No Prompt de Comando, execute:
```bash
pnpm dev
```

2. Aguarde até ver a mensagem:
```
Server running on http://localhost:3000/
```

3. Abra seu navegador e acesse: http://localhost:3000

### Modo Produção (Para uso contínuo)

1. Compile o projeto:
```bash
pnpm build
```

2. Inicie o servidor:
```bash
pnpm start
```

3. Acesse: http://localhost:3000

## 🔧 Configuração Inicial na Aplicação

### 1. Fazer Login
- A aplicação usa autenticação Manus OAuth
- Se você não tiver conta Manus, pode desabilitar a autenticação (veja seção abaixo)

### 2. Configurar Token do OpenProject
1. Acesse a página **Configurações**
2. Cole seu token de API do OpenProject
3. Clique em "Salvar Configuração"
4. Teste a conexão

### 3. Começar a Usar
- Vá para **Registrar Tempo**
- Preencha os dados da atividade
- Salve e depois envie para o OpenProject

## 🔓 Desabilitar Autenticação (Opcional)

Se você quiser usar sem autenticação Manus:

1. Edite o arquivo `client/src/components/DashboardLayout.tsx`
2. Localize a seção que verifica `if (!user)`
3. Comente ou remova essa verificação
4. Ou crie um usuário mock para desenvolvimento

**Nota**: Isso é apenas para desenvolvimento local. Não recomendado para produção.

## ❌ Solução de Problemas

### Erro: "Cannot find module"
**Solução**: Execute novamente `pnpm install`

### Erro: "Port 3000 is already in use"
**Solução**: 
1. Feche outros programas que usam a porta 3000
2. Ou altere a porta no arquivo de configuração

### Erro: "Database connection failed"
**Solução**:
1. Verifique se o MySQL está rodando
2. Confirme as credenciais no arquivo `.env`
3. Teste a conexão com o banco usando MySQL Workbench

### Erro: "ECONNREFUSED" ao conectar com OpenProject
**Solução**:
1. Verifique sua conexão com a internet
2. Confirme se o token está correto
3. Teste acessando https://projetos.pontoid.com.br no navegador

### Erro: "Cannot read property of undefined"
**Solução**:
1. Limpe o cache do navegador
2. Reinicie o servidor
3. Execute `pnpm dev` novamente

## 🛑 Parar a Aplicação

No Prompt de Comando onde o servidor está rodando:
- Pressione `Ctrl + C`
- Digite `S` para confirmar

## 📚 Comandos Úteis

```bash
# Instalar dependências
pnpm install

# Rodar em desenvolvimento
pnpm dev

# Compilar para produção
pnpm build

# Rodar em produção
pnpm start

# Atualizar schema do banco
pnpm db:push

# Ver logs do banco
pnpm db:studio
```

## 🆘 Suporte

Se encontrar problemas:
1. Verifique se todos os pré-requisitos estão instalados
2. Confirme se o MySQL está rodando
3. Revise as configurações do arquivo `.env`
4. Consulte os logs de erro no terminal

## 📝 Notas Importantes

- **Backup**: Faça backup regular do banco de dados
- **Segurança**: Não compartilhe seu arquivo `.env`
- **Token**: Mantenha seu token do OpenProject seguro
- **Atualizações**: Execute `pnpm install` após atualizar o código

## 🎯 Próximos Passos

Após a instalação bem-sucedida:
1. Configure seu token do OpenProject
2. Teste registrando uma atividade
3. Verifique se o envio para o OpenProject funciona
4. Explore as funcionalidades de listagem e gerenciamento

---

**Desenvolvido para facilitar o gerenciamento de time entries no OpenProject** 🚀

