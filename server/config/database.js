const { Sequelize } = require('sequelize');
require('dotenv').config({ override: true });

const sequelize = new Sequelize(
  process.env.DB_NAME || 'meeting_summarizer_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    dialect: 'mysql',
    logging: false, // Set to console.log to see SQL queries in development
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true
    }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL Database connection has been established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    // If database doesn't exist, we can handle it or let Sequelize create it (though Sequelize needs the database to exist to connect).
    // In our README we'll instruct them to create the database.
  }
};

module.exports = {
  sequelize,
  connectDB
};
