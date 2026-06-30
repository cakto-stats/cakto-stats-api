require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const webhookRoutes = require('./routes/webhook');
const publicRoutes  = require('./routes/public');

const app = express();
app.use(express.json());

// CORS: só a ferramenta do Facebook (GitHub Pages) pode consultar as rotas públicas.
// O webhook da Cakto não passa por CORS (é server-to-server, não browser).
const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
app.use('/api', cors({ origin: allowedOrigin }));

app.use('/webhook', webhookRoutes);
app.use('/api', publicRoutes);

app.get('/', (req, res) => res.send('cakto-stats-api no ar ✅'));

const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`🚀 Rodando na porta ${PORT}`)))
  .catch(err => {
    console.error('Erro ao conectar no MongoDB:', err);
    process.exit(1);
  });