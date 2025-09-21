const config = require('../../config');
const providers = config.providers;
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const moment = require('moment');

module.exports = function(sequelize, DataTypes) {
  const stocks = sequelize.define(
    'stocks',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

symbol: {
        type: DataTypes.TEXT,

      },

company_name: {
        type: DataTypes.TEXT,

      },

current_price: {
        type: DataTypes.DECIMAL,

      },

market_cap: {
        type: DataTypes.DECIMAL,

      },

      importHash: {
        type: DataTypes.STRING(255),
        allowNull: true,
        unique: true,
      },
    },
    {
      timestamps: true,
      paranoid: true,
      freezeTableName: true,
    },
  );

  stocks.associate = (db) => {

    db.stocks.belongsTo(db.users, {
      as: 'createdBy',
    });

    db.stocks.belongsTo(db.users, {
      as: 'updatedBy',
    });
  };

  return stocks;
};

