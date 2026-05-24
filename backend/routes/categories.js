const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { Category } = require('../models');
const validate = require('../middleware/validate');

// GET /api/categories — все категории
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']]
    });
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

// GET /api/categories/:id
router.get('/:id', async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Категория не найдена' });
    }
    res.json(category);
  } catch (error) {
    next(error);
  }
});

// POST /api/categories — создание
router.post('/',
  validate([
    body('name').notEmpty().withMessage('Название категории обязательно'),
  ]),
  async (req, res, next) => {
    try {
      const { name, description } = req.body;
      const category = await Category.create({ name, description: description || null });
      res.status(201).json(category);
    } catch (error) {
      next(error);
    }
  }
);

// PUT /api/categories/:id — обновление
router.put('/:id',
  validate([
    body('name').optional().notEmpty().withMessage('Название не может быть пустым'),
  ]),
  async (req, res, next) => {
    try {
      const category = await Category.findByPk(req.params.id);
      if (!category) {
        return res.status(404).json({ error: 'Категория не найдена' });
      }
      const { name, description } = req.body;
      await category.update({
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
      });
      res.json(category);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/categories/:id — удаление
router.delete('/:id', async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Категория не найдена' });
    }
    await category.destroy();
    res.json({ message: 'Категория удалена' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
