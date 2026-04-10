const pedidoService = require('../services/pedidoService');

function criarPedido(req, res) {
  try {
    const pedido = pedidoService.criarPedido();
    return res.status(201).json({ sucesso: true, data: pedido });
  } catch (err) {
    return res.status(err.status || 500).json({ sucesso: false, erro: err.message || 'Erro interno.' });
  }
}

function adicionarItem(req, res) {
  try {
    const pedido = pedidoService.adicionarItem(req.params.id, req.body);
    return res.status(200).json({ sucesso: true, data: pedido });
  } catch (err) {
    return res.status(err.status || 500).json({ sucesso: false, erro: err.message || 'Erro interno.' });
  }
}

function finalizarPedido(req, res) {
  try {
    const pedido = pedidoService.finalizarPedido(req.params.id);
    return res.status(200).json({ sucesso: true, data: pedido });
  } catch (err) {
    return res.status(err.status || 500).json({ sucesso: false, erro: err.message || 'Erro interno.' });
  }
}

function listarPedidos(req, res) {
  try {
    const pedidos = pedidoService.listarPedidos();
    return res.status(200).json({ sucesso: true, data: pedidos });
  } catch (err) {
    return res.status(500).json({ sucesso: false, erro: 'Erro interno.' });
  }
}

function buscarPedido(req, res) {
  try {
    const pedido = pedidoService.buscarPedidoPorId(req.params.id);
    if (!pedido) return res.status(404).json({ sucesso: false, erro: 'Pedido não encontrado.' });
    return res.status(200).json({ sucesso: true, data: pedido });
  } catch (err) {
    return res.status(500).json({ sucesso: false, erro: 'Erro interno.' });
  }
}

module.exports = { criarPedido, adicionarItem, finalizarPedido, listarPedidos, buscarPedido };
