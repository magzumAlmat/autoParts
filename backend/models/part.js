'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Part extends Model {
    static associate(models) {
      Part.hasMany(models.OrderItem, { foreignKey: 'partId' });
      Part.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });
    }
  }
  Part.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    partNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Part',
  });
  return Part;
};