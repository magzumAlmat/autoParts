const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { Part, Category } = require('../models');
const { Op } = require('sequelize');
const validate = require('../middleware/validate');

// GET /api/parts — список с пагинацией, поиском, фильтром по категории
router.get('/', async (req, res, next) => {
  try {
    const { search, categoryId, page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let where = {};
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { partNumber: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    if (categoryId) {
      where.categoryId = parseInt(categoryId);
    }

    const { count, rows } = await Part.findAndCountAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset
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

// GET /api/parts/:id — одна запчасть
router.get('/:id', async (req, res, next) => {
  try {
    const part = await Part.findByPk(req.params.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
    });
    if (!part) {
      return res.status(404).json({ error: 'Запчасть не найдена' });
    }
    res.json(part);
  } catch (error) {
    next(error);
  }
});

// POST /api/parts — создание
router.post('/',
  validate([
    body('name').notEmpty().withMessage('Название обязательно'),
    body('partNumber').notEmpty().withMessage('Артикул обязателен'),
    body('price').isFloat({ min: 0 }).withMessage('Цена должна быть положительным числом'),
    body('quantity').isInt({ min: 0 }).withMessage('Количество должно быть >= 0'),
  ]),
  async (req, res, next) => {
    try {
      const { name, partNumber, price, quantity, categoryId } = req.body;
      const part = await Part.create({ name, partNumber, price, quantity, categoryId: categoryId || null });
      const partWithCategory = await Part.findByPk(part.id, {
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
      });
      res.status(201).json(partWithCategory);
    } catch (error) {
      next(error);
    }
  }
);

// PUT /api/parts/:id — обновление
router.put('/:id',
  validate([
    body('name').optional().notEmpty().withMessage('Название не может быть пустым'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Цена должна быть положительным числом'),
    body('quantity').optional().isInt({ min: 0 }).withMessage('Количество должно быть >= 0'),
  ]),
  async (req, res, next) => {
    try {
      const part = await Part.findByPk(req.params.id);
      if (!part) {
        return res.status(404).json({ error: 'Запчасть не найдена' });
      }
      const { name, partNumber, price, quantity, categoryId } = req.body;
      await part.update({
        ...(name !== undefined && { name }),
        ...(partNumber !== undefined && { partNumber }),
        ...(price !== undefined && { price }),
        ...(quantity !== undefined && { quantity }),
        ...(categoryId !== undefined && { categoryId: categoryId || null }),
      });
      const updatedPart = await Part.findByPk(part.id, {
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
      });
      res.json(updatedPart);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/parts/:id — удаление
router.delete('/:id', async (req, res, next) => {
  try {
    const part = await Part.findByPk(req.params.id);
    if (!part) {
      return res.status(404).json({ error: 'Запчасть не найдена' });
    }
    await part.destroy();
    res.json({ message: 'Запчасть удалена' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
