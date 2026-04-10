const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/database');

// Limpa o banco antes de cada teste
beforeEach(() => {
  resetDB();
});

// =============================================
// TESTES DE REGRA DE NEGÓCIO (3)
// =============================================

describe('Regra de Negócio: Total do pedido', () => {
  test('Calcula total corretamente com múltiplos itens', async () => {
    // Cria produto A: R$10,00 e produto B: R$25,50
    const respA = await request(app).post('/api/produtos').send({ nome: 'Produto A', preco: 10.00 });
    const respB = await request(app).post('/api/produtos').send({ nome: 'Produto B', preco: 25.50 });
    const idA = respA.body.data.id;
    const idB = respB.body.data.id;

    // Cria pedido e adiciona 2x A + 3x B
    const { body: pedidoResp } = await request(app).post('/api/pedidos');
    const pedidoId = pedidoResp.data.id;

    await request(app).post(`/api/pedidos/${pedidoId}/itens`).send({ produtoId: idA, quantidade: 2 });
    await request(app).post(`/api/pedidos/${pedidoId}/itens`).send({ produtoId: idB, quantidade: 3 });

    // Total esperado: (10 * 2) + (25.50 * 3) = 20 + 76.50 = 96.50
    const { body } = await request(app).get(`/api/pedidos/${pedidoId}`);
    expect(body.data.total).toBe(96.50);
  });
});

describe('Regra de Negócio: Validação de entrada', () => {
  test('Rejeita preço negativo no produto', async () => {
    const { status, body } = await request(app)
      .post('/api/produtos')
      .send({ nome: 'Produto Inválido', preco: -5 });

    expect(status).toBe(400);
    expect(body.sucesso).toBe(false);
    expect(body.erro).toMatch(/negativo/i);
  });

  test('Rejeita quantidade zero ou negativa ao adicionar item', async () => {
    const { body: prod } = await request(app).post('/api/produtos').send({ nome: 'X', preco: 10 });
    const { body: ped } = await request(app).post('/api/pedidos');

    const { status, body } = await request(app)
      .post(`/api/pedidos/${ped.data.id}/itens`)
      .send({ produtoId: prod.data.id, quantidade: 0 });

    expect(status).toBe(400);
    expect(body.sucesso).toBe(false);
    expect(body.erro).toMatch(/maior que zero/i);
  });
});

describe('Regra de Negócio: Pedido finalizado', () => {
  test('Não permite adicionar item a pedido finalizado', async () => {
    const { body: prod } = await request(app).post('/api/produtos').send({ nome: 'Y', preco: 20 });
    const { body: ped } = await request(app).post('/api/pedidos');
    const pedidoId = ped.data.id;

    await request(app).post(`/api/pedidos/${pedidoId}/itens`).send({ produtoId: prod.data.id, quantidade: 1 });
    await request(app).post(`/api/pedidos/${pedidoId}/finalizar`);

    // Tenta adicionar após finalizar
    const { status, body } = await request(app)
      .post(`/api/pedidos/${pedidoId}/itens`)
      .send({ produtoId: prod.data.id, quantidade: 1 });

    expect(status).toBe(400);
    expect(body.sucesso).toBe(false);
    expect(body.erro).toMatch(/finalizado/i);
  });
});

// =============================================
// TESTES DE API (2)
// =============================================

describe('API: Criar pedido', () => {
  test('POST /api/pedidos retorna pedido com status ABERTO', async () => {
    const { status, body } = await request(app).post('/api/pedidos');

    expect(status).toBe(201);
    expect(body.sucesso).toBe(true);
    expect(body.data.status).toBe('ABERTO');
    expect(body.data.id).toBeDefined();
    expect(body.data.total).toBe(0);
  });
});

describe('API: Finalizar pedido', () => {
  test('POST /api/pedidos/:id/finalizar muda status para FINALIZADO', async () => {
    const { body: prod } = await request(app).post('/api/produtos').send({ nome: 'Tênis', preco: 150 });
    const { body: ped } = await request(app).post('/api/pedidos');
    const pedidoId = ped.data.id;

    await request(app).post(`/api/pedidos/${pedidoId}/itens`).send({ produtoId: prod.data.id, quantidade: 1 });

    const { status, body } = await request(app).post(`/api/pedidos/${pedidoId}/finalizar`);

    expect(status).toBe(200);
    expect(body.data.status).toBe('FINALIZADO');
    expect(body.data.finalizadoEm).toBeDefined();
  });
});

// =============================================
// TESTE DE ERRO (1)
// =============================================

describe('Erro: Produto inexistente', () => {
  test('Retorna 404 ao adicionar produto que não existe', async () => {
    const { body: ped } = await request(app).post('/api/pedidos');

    const { status, body } = await request(app)
      .post(`/api/pedidos/${ped.data.id}/itens`)
      .send({ produtoId: 99999, quantidade: 1 });

    expect(status).toBe(404);
    expect(body.sucesso).toBe(false);
    expect(body.erro).toMatch(/não encontrado/i);
  });
});
