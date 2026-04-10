const { readDB, writeDB } = require('../database');

function criarProduto({ nome, preco }) {
  if (!nome || typeof nome !== 'string' || nome.trim() === '') {
    throw { status: 400, message: 'Nome do produto é obrigatório.' };
  }
  if (preco === undefined || preco === null) {
    throw { status: 400, message: 'Preço é obrigatório.' };
  }
  const precoNum = parseFloat(preco);
  if (isNaN(precoNum) || precoNum < 0) {
    throw { status: 400, message: 'Preço não pode ser negativo.' };
  }

  const db = readDB();
  const produto = {
    id: db.nextId.produto++,
    nome: nome.trim(),
    preco: parseFloat(precoNum.toFixed(2)),
    criadoEm: new Date().toISOString(),
  };
  db.produtos.push(produto);
  writeDB(db);
  return produto;
}

function listarProdutos() {
  const db = readDB();
  return db.produtos;
}

function buscarProdutoPorId(id) {
  const db = readDB();
  return db.produtos.find(p => p.id === parseInt(id)) || null;
}

module.exports = { criarProduto, listarProdutos, buscarProdutoPorId };
