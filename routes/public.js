const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');

// GET /api/stats/:productId
// Retorna estatísticas seguras (sem dados de cliente) para um produto,
// usadas pela ferramenta do Facebook para mostrar prova social e selo "em alta".
router.get('/stats/:productId', async (req, res) => {
  const { productId } = req.params;

  try {
    const seteDiasAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const vinteQuatroHorasAtras = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const filtroPago = { productId, status: 'paid' };

    const [vendasSemana, vendas24h, ultimaVenda] = await Promise.all([
      Sale.countDocuments({ ...filtroPago, paidAt: { $gte: seteDiasAtras } }),
      Sale.countDocuments({ ...filtroPago, paidAt: { $gte: vinteQuatroHorasAtras } }),
      Sale.findOne(filtroPago).sort({ paidAt: -1 }).select('paidAt'),
    ]);

    res.json({
      productId,
      vendasSemana,
      vendas24h,
      // "em alta" = critério simples por enquanto: 3+ vendas nas últimas 24h.
      // Pode ser refinado depois comparando com a média histórica do produto.
      emAlta: vendas24h >= 3,
      ultimaVendaEm: ultimaVenda?.paidAt || null,
    });
  } catch (err) {
    console.error('Erro ao buscar stats:', err);
    res.status(500).json({ error: 'erro ao buscar estatísticas' });
  }
});

// GET /api/stats/by-src/:src
// Retorna vendas agrupadas por nicho buscado (o "src" que a ferramenta gera).
// Útil pra ver quais nichos convertem melhor (Fase 5 + Fase 7 / dashboard).
router.get('/stats/by-src/:src', async (req, res) => {
  try {
    const vendas = await Sale.countDocuments({ src: req.params.src, status: 'paid' });
    res.json({ src: req.params.src, vendas });
  } catch (err) {
    res.status(500).json({ error: 'erro ao buscar estatísticas' });
  }
});

module.exports = router;