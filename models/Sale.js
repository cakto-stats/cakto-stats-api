const mongoose = require('mongoose');

// Guarda cada venda recebida via webhook da Cakto.
// Mantemos o payload bruto completo em "raw" como rede de segurança,
// caso precisemos extrair um campo que não mapeamos explicitamente ainda.
const SaleSchema = new mongoose.Schema({
  caktoId:       { type: String, index: true }, // data.id do payload
  refId:         { type: String },
  event:         { type: String, index: true }, // ex: purchase_approved, purchase_refused, refund
  status:        { type: String, index: true }, // paid, refunded, waiting_payment, refused...
  productId:     { type: String, index: true },
  productName:   { type: String },
  amount:        { type: Number },
  affiliate:     { type: String },
  paymentMethod: { type: String },
  src:           { type: String, index: true }, // extraído do checkoutUrl (?src=fbgrupos-<nicho>)
  checkoutUrl:   { type: String },
  paidAt:        { type: Date },
  caktoCreatedAt:{ type: Date },
  raw:           { type: mongoose.Schema.Types.Mixed }, // payload bruto completo
}, { timestamps: true }); // createdAt/updatedAt = quando NÓS recebemos o webhook

module.exports = mongoose.model('Sale', SaleSchema);