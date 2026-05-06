import { Sequelize } from "sequelize";
import AppError from "../utils/errorHandler";

// Import environment variables
const {
  DB_HOST,
  DB_PORT,
  DB_USERNAME,
  DB_PASSWORD,
  DB_NAME,
  POOL_MAX,
  POOL_MIN,
  POOL_ACQUIRE,
  POOL_IDLE,
  DB_SSL,
} = process.env;

console.log("🔍 ENV Variables:", {
  DB_HOST,
  DB_PORT,
  DB_USERNAME,
  DB_NAME,
  POOL_MAX,
  POOL_MIN,
  POOL_ACQUIRE,
  POOL_IDLE,
});

// Validate required environment variables
if (!DB_HOST || !DB_PORT || !DB_USERNAME || !DB_PASSWORD || !DB_NAME) {
  throw new AppError(
    "❌ Missing necessary database environment variables.",
    400
  );
}

// Sequelize configuration
const sequelizeOptions: any = {
  host: DB_HOST,
  port: parseInt(DB_PORT, 10) || 5432, // Default PostgreSQL port
  dialect: "postgres",
  logging: false, // Change to `console.log` for debugging
  pool: {
    max: parseInt(POOL_MAX || "10", 10),
    min: parseInt(POOL_MIN || "0", 10),
    acquire: parseInt(POOL_ACQUIRE || "30000", 10),
    idle: parseInt(POOL_IDLE || "10000", 10),
    evict: 1000, // Helps close idle connections
  },
  dialectOptions: {
    // ssl: {
    //   require: true,
    //   rejectUnauthorized: false
    // }
  },
  define: {
    timestamps: false,
  },
};

// Initialize Sequelize
const sequelize = new Sequelize(
  DB_NAME,
  DB_USERNAME,
  DB_PASSWORD,
  sequelizeOptions
);

// **Import models after Sequelize is initialized** to prevent circular dependencies
import { db } from "../models";

(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ PostgreSQL Connection Established Successfully!");

    // Sync models (Set `{ alter: true }` only in development)
    // await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    await sequelize.sync();

    console.log("✅ Database & Models Synced Successfully.");
  } catch (error) {
    console.error("❌ PostgreSQL Connection Error:", error);
    process.exit(1); // Exit process if DB connection fails
  }
})();

export { sequelize, db };
