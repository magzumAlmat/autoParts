'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add FK for orderId
    await queryInterface.addConstraint('OrderItems', {
      fields: ['orderId'],
      type: 'foreign key',
      name: 'fk_orderitems_order',
      references: {
        table: 'Orders',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    // Add FK for partId
    await queryInterface.addConstraint('OrderItems', {
      fields: ['partId'],
      type: 'foreign key',
      name: 'fk_orderitems_part',
      references: {
        table: 'Parts',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('OrderItems', 'fk_orderitems_part');
    await queryInterface.removeConstraint('OrderItems', 'fk_orderitems_order');
  }
};
