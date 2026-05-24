const express = require('express');
const cors = require('cors');
const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');
const partsRouter = require('./routes/parts');
const ordersRouter = require('./routes/orders');
const categoriesRouter = require('./routes/categories');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001;

// Telegram Bot Setup
const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
let bot;
if (token && chatId) {
  bot = new TelegramBot(token, { polling: false });
  // Inject telegram into orders router
  ordersRouter.initTelegram(bot, chatId);
}

// Routes
app.use('/api/parts', partsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/categories', categoriesRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global Error Handler (must be after routes)
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
