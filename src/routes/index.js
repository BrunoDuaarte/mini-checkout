const express = require('express');
const router = express.Router();
const produtoController = require('../controllers/produtoController');
const pedidoController = require('../controllers/pedidoController');
const { getMetrics } = require('../middleware/metrics');

// Produtos
router.post('/produtos', produtoController.criarProduto);
router.get('/produtos', produtoController.listarProdutos);

// Pedidos
router.post('/pedidos', pedidoController.criarPedido);
router.post('/pedidos/:id/itens', pedidoController.adicionarItem);
router.post('/pedidos/:id/finalizar', pedidoController.finalizarPedido);
router.get('/pedidos', pedidoController.listarPedidos);
router.get('/pedidos/:id', pedidoController.buscarPedido);

// Métricas de observabilidade
router.get('/metricas', (req, res) => {
  res.json({ sucesso: true, data: getMetrics() });
});

module.exports = router;
