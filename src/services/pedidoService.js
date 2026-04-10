const { readDB, writeDB } = require('../database');
const { buscarProdutoPorId } = require('./produtoService');

function calcularTotal(itens) {
  return itens.reduce((acc, item) => {
    return parseFloat((acc + item.precoUnitario * item.quantidade).toFixed(2));
  }, 0);
}

function criarPedido() {
  const db = readDB();
  const pedido = {
    id: db.nextId.pedido++,
    status: 'ABERTO',
    itens: [],
    total: 0,
    criadoEm: new Date().toISOString(),
  };
  db.pedidos.push(pedido);
  writeDB(db);
  return pedido;
}

function adicionarItem(pedidoId, { produtoId, quantidade }) {
  if (quantidade === undefined || quantidade === null) {
    throw { status: 400, message: 'Quantidade é obrigatória.' };
  }
  const qtd = parseInt(quantidade);
  if (isNaN(qtd) || qtd <= 0) {
    throw { status: 400, message: 'Quantidade deve ser maior que zero.' };
  }

  const produto = buscarProdutoPorId(produtoId);
  if (!produto) {
    throw { status: 404, message: `Produto com id ${produtoId} não encontrado.` };
  }

  const db = readDB();
  const pedido = db.pedidos.find(p => p.id === parseInt(pedidoId));
  if (!pedido) {
    throw { status: 404, message: `Pedido com id ${pedidoId} não encontrado.` };
  }
  if (pedido.status === 'FINALIZADO') {
    throw { status: 400, message: 'Pedido já finalizado. Não é possível adicionar itens.' };
  }

  // Verifica se produto já está no pedido → incrementa quantidade
  const itemExistente = pedido.itens.find(i => i.produtoId === produto.id);
  if (itemExistente) {
    itemExistente.quantidade += qtd;
  } else {
    pedido.itens.push({
      produtoId: produto.id,
      nomeProduto: produto.nome,
      precoUnitario: produto.preco,
      quantidade: qtd,
    });
  }

  pedido.total = calcularTotal(pedido.itens);
  writeDB(db);
  return pedido;
}

function finalizarPedido(pedidoId) {
  const db = readDB();
  const pedido = db.pedidos.find(p => p.id === parseInt(pedidoId));
  if (!pedido) {
    throw { status: 404, message: `Pedido com id ${pedidoId} não encontrado.` };
  }
  if (pedido.status === 'FINALIZADO') {
    throw { status: 400, message: 'Pedido já está finalizado.' };
  }
  if (pedido.itens.length === 0) {
    throw { status: 400, message: 'Não é possível finalizar pedido sem itens.' };
  }

  pedido.status = 'FINALIZADO';
  pedido.finalizadoEm = new Date().toISOString();
  writeDB(db);
  return pedido;
}

function listarPedidos() {
  const db = readDB();
  return db.pedidos.map(p => ({
    id: p.id,
    status: p.status,
    total: p.total,
    qtdItens: p.itens.length,
    criadoEm: p.criadoEm,
    finalizadoEm: p.finalizadoEm || null,
  }));
}

function buscarPedidoPorId(pedidoId) {
  const db = readDB();
  return db.pedidos.find(p => p.id === parseInt(pedidoId)) || null;
}

module.exports = { criarPedido, adicionarItem, finalizarPedido, listarPedidos, buscarPedidoPorId };
