require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');
const s = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
  logging: false
});

async function check() {
  const [users] = await s.query('SELECT id, name, email, profile FROM "Users"');
  console.log("=== Users ===");
  console.log(users);
  
  const [queues] = await s.query('SELECT id, name, color FROM "Queues"');
  console.log("\n=== Queues ===");
  console.log(queues);

  const [settings] = await s.query('SELECT * FROM "Settings"');
  console.log("\n=== Settings ===");
  console.log(settings);
  
  process.exit(0);
}
check();
