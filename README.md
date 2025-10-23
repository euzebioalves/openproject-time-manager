# OpenProject Time Manager

Sistema web para gerenciamento e lançamento automatizado de time entries no OpenProject.

## 📋 Descrição

Esta aplicação resolve os problemas de gestão manual de tempo, oferecendo uma interface simplificada para:

- ✅ Registrar atividades com data, hora início e hora fim
- ✅ Cálculo automático da duração
- ✅ Associação com projetos e work packages do OpenProject
- ✅ Controle de status (pendente, enviado, erro)
- ✅ Prevenção de duplicidade de lançamentos
- ✅ Envio individual ou em lote para o OpenProject
- ✅ Marcação visual de atividades já lançadas

## 🚀 Funcionalidades

### 1. Registro de Tempo
- Formulário intuitivo para registrar atividades
- Seleção de projeto e work package diretamente da API do OpenProject
- Validação automática de horários
- Cálculo automático de duração no formato ISO 8601

### 2. Listagem de Atividades
- Visualização de todas as atividades registradas
- Filtros por status (pendente, enviado, erro)
- Indicadores visuais de status
- Ações rápidas: enviar individual, excluir
- Envio em lote de todas as atividades pendentes

### 3. Configurações
- Configuração segura do token de API do OpenProject
- Teste de conexão com a API
- Instruções de como obter o token

## 🛠️ Tecnologias

### Backend
- **Node.js** com **TypeScript**
- **tRPC** para comunicação type-safe entre frontend e backend
- **Drizzle ORM** para gerenciamento do banco de dados
- **MySQL/TiDB** como banco de dados
- Integração com **OpenProject API v3**

### Frontend
- **React 19** com **TypeScript**
- **Tailwind CSS 4** para estilização
- **shadcn/ui** para componentes de UI
- **Wouter** para roteamento
- **TanStack Query** (via tRPC) para gerenciamento de estado

## 📦 Estrutura do Banco de Dados

### Tabela: `openProjectConfig`
Armazena as configurações de conexão com OpenProject por usuário.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | int | ID único |
| userId | int | ID do usuário |
| apiToken | varchar(255) | Token de API do OpenProject |
| baseUrl | varchar(255) | URL base da instância |
| createdAt | timestamp | Data de criação |
| updatedAt | timestamp | Data de atualização |

### Tabela: `timeEntries`
Armazena as atividades/time entries localmente antes do envio.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | int | ID único |
| userId | int | ID do usuário |
| workDate | timestamp | Data do trabalho |
| startTime | timestamp | Hora de início |
| endTime | timestamp | Hora de fim |
| hours | varchar(20) | Duração (ISO 8601) |
| projectId | int | ID do projeto no OP |
| projectName | varchar(255) | Nome do projeto |
| workPackageId | int | ID do work package |
| workPackageTitle | varchar(500) | Título do work package |
| activityId | int | ID da atividade |
| activityName | varchar(255) | Nome da atividade |
| comment | text | Comentário/descrição |
| clientId | int | ID do cliente |
| clientName | varchar(255) | Nome do cliente |
| status | enum | Status: pending, sent, error |
| openProjectId | int | ID no OpenProject após envio |
| errorMessage | text | Mensagem de erro |
| createdAt | timestamp | Data de criação |
| updatedAt | timestamp | Data de atualização |

## 🔧 Configuração

### 1. Obter Token da API do OpenProject

1. Acesse sua instância do OpenProject
2. Clique no seu avatar no canto superior direito
3. Selecione "Minha conta"
4. No menu lateral, clique em "Tokens de acesso"
5. Clique em "+ Token de acesso" para criar um novo token
6. Copie o token gerado

### 2. Configurar na Aplicação

1. Acesse a página de **Configurações**
2. Cole o token no campo "Token da API"
3. Verifique se a URL está correta (padrão: https://projetos.pontoid.com.br)
4. Clique em "Salvar Configuração"
5. Teste a conexão clicando em "Testar Conexão"

## 📖 Como Usar

### Registrar uma Atividade

1. Acesse a página **Registrar Tempo**
2. Preencha:
   - Data do trabalho
   - Hora de início
   - Hora de fim
   - Selecione o projeto
   - Selecione o work package
   - Adicione um comentário (opcional)
3. Clique em "Salvar Atividade"

### Enviar para o OpenProject

**Envio Individual:**
1. Acesse **Minhas Atividades**
2. Localize a atividade pendente
3. Clique no botão de envio (ícone de seta)

**Envio em Lote:**
1. Acesse **Minhas Atividades**
2. Clique em "Enviar Todas" no topo da página
3. Aguarde o processamento

### Gerenciar Atividades

- **Excluir:** Clique no ícone de lixeira (apenas para atividades não enviadas)
- **Visualizar Status:** 
  - 🕐 **Pendente**: Ainda não foi enviada
  - ✅ **Enviado**: Já está no OpenProject
  - ❌ **Erro**: Falha no envio (veja a mensagem de erro)

## 🔒 Segurança

- O token de API é armazenado de forma segura no banco de dados
- Autenticação via Manus OAuth
- Cada usuário tem acesso apenas às suas próprias atividades
- Comunicação com OpenProject via HTTPS

## 🐛 Solução de Problemas

### Erro ao conectar com OpenProject
- Verifique se o token está correto
- Confirme se a URL está acessível
- Teste a conexão na página de Configurações

### Erro ao enviar time entry
- Verifique se o work package existe e está ativo
- Confirme se você tem permissão para registrar tempo no projeto
- Verifique se a data não está no futuro

### Atividades duplicadas
- O sistema previne duplicidade local
- Se já enviou para o OpenProject, a atividade fica marcada como "Enviado"
- Não é possível reenviar atividades já enviadas

## 📝 Formato de Duração

O sistema usa o formato ISO 8601 para duração:

| Decimal | ISO 8601 | Descrição |
|---------|----------|-----------|
| 0.33h | PT20M | 20 minutos |
| 0.50h | PT30M | 30 minutos |
| 1.00h | PT1H | 1 hora |
| 1.25h | PT1H15M | 1 hora e 15 minutos |
| 1.50h | PT1H30M | 1 hora e 30 minutos |
| 2.00h | PT2H | 2 horas |

## 🤝 Suporte

Para problemas ou dúvidas:
1. Verifique a documentação acima
2. Teste a conexão com OpenProject
3. Consulte os logs de erro nas atividades

## 📄 Licença

Este projeto foi desenvolvido para uso interno da PontoiD.

