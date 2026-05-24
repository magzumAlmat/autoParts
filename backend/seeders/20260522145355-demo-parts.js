'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Insert categories first
    await queryInterface.bulkInsert('Categories', [
      {
        name: 'Фильтры',
        description: 'Масляные, воздушные, топливные фильтры',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Тормозная система',
        description: 'Колодки, диски, суппорты',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Зажигание',
        description: 'Свечи, катушки зажигания, провода',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'ГРМ',
        description: 'Ремни, ролики, цепи ГРМ',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});

    // Get category IDs
    const categories = await queryInterface.sequelize.query(
      'SELECT id, name FROM "Categories" ORDER BY id',
      { type: Sequelize.QueryTypes.SELECT }
    );
    const catMap = {};
    categories.forEach(c => { catMap[c.name] = c.id; });

    await queryInterface.bulkInsert('Parts', [
      {
        name: 'Фильтр масляный',
        partNumber: 'OC90',
        quantity: 50,
        price: 450,
        categoryId: catMap['Фильтры'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Колодки тормозные передние',
        partNumber: 'GDB1330',
        quantity: 20,
        price: 2500,
        categoryId: catMap['Тормозная система'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Свеча зажигания',
        partNumber: 'BKR6E-11',
        quantity: 100,
        price: 300,
        categoryId: catMap['Зажигание'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ремень ГРМ',
        partNumber: '5419XS',
        quantity: 10,
        price: 1800,
        categoryId: catMap['ГРМ'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Фильтр воздушный',
        partNumber: 'AP149/1',
        quantity: 35,
        price: 600,
        categoryId: catMap['Фильтры'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Диск тормозной передний',
        partNumber: 'DF4381',
        quantity: 8,
        price: 3200,
        categoryId: catMap['Тормозная система'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Катушка зажигания',
        partNumber: '0221504024',
        quantity: 15,
        price: 2100,
        categoryId: catMap['Зажигание'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ролик натяжной ГРМ',
        partNumber: 'VKM15121',
        quantity: 12,
        price: 1400,
        categoryId: catMap['ГРМ'] || null,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Parts', null, {});
    await queryInterface.bulkDelete('Categories', null, {});
  }
};
