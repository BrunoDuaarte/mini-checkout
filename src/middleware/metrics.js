const metrics = {
  requests: {},
  errors: 0,
  totalErrors: {},
};

function metricsMiddleware(req, res, next) {
  const start = Date.now();
  const route = `${req.method} ${req.path}`;

  res.on('finish', () => {
    const ms = Date.now() - start;

    if (!metrics.requests[route]) {
      metrics.requests[route] = { count: 0, totalMs: 0, errors: 0 };
    }
    metrics.requests[route].count++;
    metrics.requests[route].totalMs += ms;

    if (res.statusCode >= 400) {
      metrics.requests[route].errors++;
      metrics.errors++;
    }

    // Log seguro: sem dados sensíveis do body
    console.log(`[${new Date().toISOString()}] ${route} → ${res.statusCode} (${ms}ms)`);
  });

  next();
}

function getMetrics() {
  const summary = {};
  for (const [route, data] of Object.entries(metrics.requests)) {
    summary[route] = {
      chamadas: data.count,
      mediaMs: data.count > 0 ? Math.round(data.totalMs / data.count) : 0,
      erros: data.errors,
    };
  }
  return { rotas: summary, totalErros: metrics.errors };
}

module.exports = { metricsMiddleware, getMetrics };
