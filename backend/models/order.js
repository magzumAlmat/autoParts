'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      Order.hasMany(models.OrderItem, { foreignKey: 'orderId', as: 'items' });
    }
  }
  Order.init({
    description: DataTypes.TEXT,
    totalPrice: DataTypes.DECIMAL(10, 2),
    status: {
      type: DataTypes.ENUM('new', 'processing', 'completed', 'cancelled'),
      defaultValue: 'new',
      allowNull: false
    },
    customerName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    customerPhone: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Order',
  });
  return Order;
};