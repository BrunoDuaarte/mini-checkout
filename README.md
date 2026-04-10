# Mini Checkout

Sistema de pedidos para e-commerce com foco em **qualidade de software**.  
Construído com **Node.js + Express** e armazenamento em arquivo JSON.

---

## Como rodar

### Pré-requisitos
- Node.js 18+ instalado
- npm

### Passos

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor
npm start

# 3. Acessar no navegador
# http://localhost:3000
```

### Rodar os testes
```bash
npm test
```

---

## Endpoints da API

Base URL: `http://localhost:3000/api`

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/produtos` | Cria um produto |
| `GET` | `/produtos` | Lista todos os produtos |
| `POST` | `/pedidos` | Cria um pedido (status: ABERTO) |
| `POST` | `/pedidos/:id/itens` | Adiciona item ao pedido |
| `POST` | `/pedidos/:id/finalizar` | Finaliza pedido (status: FINALIZADO) |
| `GET` | `/pedidos` | Lista pedidos com total |
| `GET` | `/pedidos/:id` | Busca pedido por ID |
| `GET` | `/metricas` | Retorna métricas de tempo e erros |

### Exemplos de uso (cURL)

```bash
# Criar produto
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{"nome": "Tênis Nike", "preco": 299.90}'

# Criar pedido
curl -X POST http://localhost:3000/api/pedidos

# Adicionar item (pedidoId=1, produtoId=1, qty=2)
curl -X POST http://localhost:3000/api/pedidos/1/itens \
  -H "Content-Type: application/json" \
  -d '{"produtoId": 1, "quantidade": 2}'

# Finalizar pedido
curl -X POST http://localhost:3000/api/pedidos/1/finalizar

# Ver métricas
curl http://localhost:3000/api/metricas
```

---

## Estrutura do projeto

```
mini-checkout/
├── server.js              # Ponto de entrada
├── data.json              # Banco de dados (JSON)
├── src/
│   ├── app.js             # Configuração do Express
│   ├── database.js        # Camada de dados
│   ├── routes/index.js    # Roteamento
│   ├── controllers/       # Controladores (recebem request/response)
│   │   ├── produtoController.js
│   │   └── pedidoController.js
│   ├── services/          # Regras de negócio
│   │   ├── produtoService.js
│   │   └── pedidoService.js
│   └── middleware/
│       └── metrics.js     # Observabilidade (tempo + erros)
├── public/
│   └── index.html         # Frontend
└── tests/
    └── checkout.test.js   # Testes automatizados (Jest + Supertest)
```

---

## Tecnologias

- **Runtime**: Node.js
- **Framework**: Express
- **Banco**: Arquivo JSON (sem dependências nativas)
- **Testes**: Jest + Supertest
- **Frontend**: HTML + CSS + JS puro
