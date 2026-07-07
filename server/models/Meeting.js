const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Meeting = sequelize.define('Meeting', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  audio_url: {
    type: DataTypes.STRING,
    allowNull: true
  },
  transcript: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },
  summary: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },
  key_points: {
    type: DataTypes.TEXT('long'), // Stored as JSON string or raw text
    allowNull: true
  },
  action_items: {
    type: DataTypes.TEXT('long'), // Stored as JSON string or raw text
    allowNull: true
  },
  important_decisions: {
    type: DataTypes.TEXT('long'), // Stored as JSON string or raw text
    allowNull: true
  }
}, {
  tableName: 'meetings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Meeting;
