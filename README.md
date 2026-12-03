# Gerenciador de Tarefas

Este projeto é um sistema web para cadastrar e organizar tarefas. Nele é possível adicionar tarefas, editar informações, excluir registros, definir prioridades e separar as tarefas por categorias.

## Tecnologias utilizadas

- HTML
- CSS
- JavaScript
- Node.js
- Express
- MySQL (TiDB Cloud)

## Funcionalidades

- Cadastrar tarefas.
- Listar tarefas cadastradas.
- Editar tarefas.
- Excluir tarefas.
- Marcar tarefas como concluídas ou pendentes.
- Criar e organizar categorias.
- Definir prioridades: baixa, média e alta.
- Filtrar tarefas por status, prioridade e categoria.

## Estrutura do projeto

```text
gerenciador-de-tarefas/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   └── server.js
│   └── package.json
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── index.html
│
├── package.json
└── README.md
```

## Como executar o projeto

**1.** Clone o repositório:

```bash
git clone https://github.com/cleirtontorres/gerenciador-de-tarefas.git
```

**2.** Entre na pasta do projeto:

```bash
cd gerenciador-de-tarefas
```

**3.** Entre na pasta do backend e instale as dependências:

```bash
cd backend
npm install
```

**4.** Crie um arquivo `.env` dentro da pasta `backend` e configure os dados de conexão com o banco:

```env
DB_HOST=seu_host
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=seu_banco
DB_PORT=sua_porta
PORT=3000
```

**5.** Inicie o servidor:

```bash
npm start
```

## Acesso online

Aplicação: https://gerenciador-de-tarefas-app.onrender.com

Repositório: https://github.com/cleirtontorres/gerenciador-de-tarefas

---

Desenvolvido por Cleirton Torres.