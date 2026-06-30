const mongoose = require('mongoose');

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI não configurada nas variáveis de ambiente.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB conectado');
}

module.exports = connectDB;