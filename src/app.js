const express = require('express');
const cors = require('cors');
const path = require('path');
const { metricsMiddleware } = require('./middleware/metrics');
const routes = require('./routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(metricsMiddleware);

// Serve frontend estático
app.use(express.static(path.join(__dirname, '..', 'public')));

// API routes
app.use('/api', routes);

// Rota raiz → frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Handler de rotas não encontradas
app.use((req, res) => {
  res.status(404).json({ sucesso: false, erro: 'Rota não encontrada.' });
});

module.exports = app;
