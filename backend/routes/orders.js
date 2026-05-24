const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { Order, OrderItem, Part } = require('../models');
const validate = require('../middleware/validate');

// Telegram bot instance will be injected
let bot, chatId;

router.initTelegram = (botInstance, chatIdValue) => {
  bot = botInstance;
  chatId = chatIdValue;
};

// GET /api/orders — список заказов с пагинацией
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let where = {};
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{ model: Part, attributes: ['id', 'name', 'partNumber', 'price'] }]
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
      distinct: true
    });

    res.json({
      items: rows,
      totalItems: count,
      totalPages: Math.ceil(count / parseInt(limit)),
      currentPage: parseInt(page)
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id — детали заказа
router.get('/:id', async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{ model: Part, attributes: ['id', 'name', 'partNumber', 'price'] }]
      }]
    });
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
});

// POST /api/orders — оформление заказа
router.post('/',
  validate([
    body('items').isArray({ min: 1 }).withMessage('Необходимо добавить хотя бы одну позицию'),
    body('items.*.partId').isInt().withMessage('Некорректный ID запчасти'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Количество должно быть >= 1'),
  ]),
  async (req, res, next) => {
    const t = await Part.sequelize.transaction();
    try {
      const { items, description, customerName, customerPhone } = req.body;
      
      let totalPrice = 0;
      const orderItemsData = [];

      for (const item of items) {
        const part = await Part.findByPk(item.partId, { transaction: t });
        if (!part) {
          throw Object.assign(new Error(`Запчасть с ID ${item.partId} не найдена`), { statusCode: 400 });
        }
        if (part.quantity < item.quantity) {
          throw Object.assign(
            new Error(`Недостаточно "${part.name}" на складе. Доступно: ${part.quantity}, запрошено: ${item.quantity}`),
            { statusCode: 400 }
          );
        }

        await part.update({ quantity: part.quantity - item.quantity }, { transaction: t });
        
        totalPrice += parseFloat(part.price) * item.quantity;
        orderItemsData.push({
          partId: part.id,
          quantity: item.quantity,
          partName: part.name
        });
      }

      const order = await Order.create({
        description,
        totalPrice,
        status: 'new',
        customerName: customerName || null,
        customerPhone: customerPhone || null
      }, { transaction: t });
      
      for (const itemData of orderItemsData) {
        await OrderItem.create({
          orderId: order.id,
          partId: itemData.partId,
          quantity: itemData.quantity
        }, { transaction: t });
      }

      await t.commit();

      // Send Telegram Notification
      if (bot && chatId) {
        let message = `🆕 Новый заказ №${order.id}\n`;
        if (customerName) message += `👤 Клиент: ${customerName}\n`;
        if (customerPhone) message += `📱 Телефон: ${customerPhone}\n`;
        message += `📝 Описание: ${description || 'Нет'}\n`;
        message += `💰 Итого: ${totalPrice} ₽\n\nПозиции:\n`;
        orderItemsData.forEach(item => {
          message += `- ${item.partName} x${item.quantity}\n`;
        });
        bot.sendMessage(chatId, message).catch(err => console.error('Telegram error:', err));
      }

      // Reload with associations
      const fullOrder = await Order.findByPk(order.id, {
        include: [{
          model: OrderItem,
          as: 'items',
          include: [{ model: Part, attributes: ['id', 'name', 'partNumber', 'price'] }]
        }]
      });

      res.status(201).json(fullOrder);
    } catch (error) {
      await t.rollback();
      next(error);
    }
  }
);

// PUT /api/orders/:id/status — смена статуса
router.put('/:id/status',
  validate([
    body('status').isIn(['new', 'processing', 'completed', 'cancelled']).withMessage('Некорректный статус'),
  ]),
  async (req, res, next) => {
    try {
      const order = await Order.findByPk(req.params.id, {
        include: [{
          model: OrderItem,
          as: 'items',
          include: [{ model: Part, attributes: ['id', 'name', 'partNumber', 'price'] }]
        }]
      });
      if (!order) {
        return res.status(404).json({ error: 'Заказ не найден' });
      }

      const oldStatus = order.status;
      await order.update({ status: req.body.status });

      // Telegram notification about status change
      if (bot && chatId) {
        const statusLabels = {
          new: '🆕 Новый',
          processing: '🔄 В работе',
          completed: '✅ Выполнен',
          cancelled: '❌ Отменён'
        };
        const message = `📋 Заказ №${order.id}\nСтатус: ${statusLabels[oldStatus]} → ${statusLabels[req.body.status]}`;
        bot.sendMessage(chatId, message).catch(err => console.error('Telegram error:', err));
      }

      res.json(order);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
