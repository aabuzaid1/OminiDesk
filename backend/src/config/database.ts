require("../bootstrap");

module.exports = {
  define: {
    charset: "utf8mb4",
    collate: "utf8mb4_bin"
  },
  dialect: process.env.DB_DIALECT || "mysql",
  timezone: "-03:00",
  ...(process.env.DATABASE_URL ? {} : {
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
  }),
  logging: false,
  use_env_variable: process.env.DATABASE_URL ? "DATABASE_URL" : undefined,
  dialectOptions: process.env.DB_DIALECT === "postgres" ? {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  } : {}
};
