const config = require('../../config');
const providers = config.providers;
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const moment = require('moment');

module.exports = function(sequelize, DataTypes) {
  const portfolios = sequelize.define(
    'portfolios',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

total_value: {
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

  portfolios.associate = (db) => {

    db.portfolios.belongsTo(db.users, {
      as: 'createdBy',
    });

    db.portfolios.belongsTo(db.users, {
      as: 'updatedBy',
    });
  };

  return portfolios;
};

