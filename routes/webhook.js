const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');

// Extrai o parâmetro src= de uma checkoutUrl, se existir.
// Ex: https://pay.cakto.com.br/XYZ?affiliate=abc&src=fbgrupos-futebol -> "fbgrupos-futebol"
function extractSrc(checkoutUrl) {
  if (!checkoutUrl) return null;
  try {
    const url = new URL(checkoutUrl);
    return url.searchParams.get('src') || null;
  } catch {
    return null;
  }
}

// POST /webhook/cakto
// Recebe qualquer evento de venda configurado no painel da Cakto.
router.post('/cakto', async (req, res) => {
  const body = req.body || {};

  // Verificação de segurança: o secret enviado no corpo precisa bater com
  // o configurado nas variáveis de ambiente. Isso evita que qualquer pessoa
  // forje uma "venda falsa" mandando POST direto pra essa rota.
  if (!process.env.CAKTO_WEBHOOK_SECRET || body.secret !== process.env.CAKTO_WEBHOOK_SECRET) {
    console.warn('⚠️ Webhook recebido com secret inválido ou ausente.');
    return res.status(401).json({ error: 'secret inválido' });
  }

  const data = body.data || {};

  try {
    await Sale.create({
      caktoId:        data.id,
      refId:          data.refId,
      event:          body.event,
      status:         data.status,
      productId:      data.product?.id,
      productName:    data.product?.name,
      amount:         data.amount,
      affiliate:      data.affiliate,
      paymentMethod:  data.paymentMethod,
      src:            extractSrc(data.checkoutUrl),
      checkoutUrl:    data.checkoutUrl,
      paidAt:         data.paidAt ? new Date(data.paidAt) : null,
      caktoCreatedAt: data.createdAt ? new Date(data.createdAt) : null,
      raw:            body,
    });

    // Responde rápido com 200 — a Cakto espera confirmação de recebimento.
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Erro ao salvar venda do webhook:', err);
    // Mesmo em erro interno, evitamos 500 pra Cakto não ficar reenviando
    // indefinidamente um payload que talvez tenha um formato inesperado.
    // O erro fica registrado no log do Render pra investigação manual.
    res.status(200).json({ ok: false, logged: true });
  }
});

module.exports = router;