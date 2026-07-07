const { sequelize } = require('../config/database');
const User = require('./User');
const Meeting = require('./Meeting');

// Define associations
User.hasMany(Meeting, {
  foreignKey: 'user_id',
  onDelete: 'CASCADE'
});

Meeting.belongsTo(User, {
  foreignKey: 'user_id'
});

module.exports = {
  sequelize,
  User,
  Meeting
};
