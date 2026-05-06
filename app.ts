// Environment & Config
import dotenv from "dotenv";
dotenv.config({ path: `config/.env.${process.env.NODE_ENV}` });
import express, { Request, Response, NextFunction } from "express";
import path from "path";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerDoc from "./swagger";
import passportConfig from "./middleware/passportConfig";
import { globalResponse } from "./utils/others";
import ErrorMiddleware from "./middleware/Error";
import allRoutes from "./routes/index";
import { morgan, customFormat } from "./utils/morganSettings";
// language
import i18n from './utils/i18n'; // Import i18n configuration
import middleware from 'i18next-http-middleware';
// locals
import './locales/ar/translation.json';
import './locales/en/translation.json';
// well known
import './well-known/assetlinks.json';
import './well-known/apple-app-site-association.json';

// Initialize Express App
const app: any = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "*" }));
app.use(morgan(customFormat)); // Logging
app.use(globalResponse);       // Global response formatting

// Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc, {
  swaggerOptions: {
    lang: 'en', // Force default language to English
  }
}));

// serve the static file for android
app.get("/.well-known/assetlinks.json", (req:any, res:any) => {
  res.setHeader("Content-Type", "application/json");
  res.sendFile(path.join(__dirname, "./well-known/assetlinks.json"));
});
// serve the static file FOR IOS
app.get("/.well-known/apple-app-site-association", (req:any, res:any) => {
  res.setHeader("Content-Type", "application/json");
  res.sendFile(path.join(__dirname, "./well-known/apple-app-site-association.json"));
});

// Routes
app.use("/api/v1", allRoutes);

// Add i18next middleware to Express
app.use(middleware.handle(i18n));

// GraphQL
// app.use('/api/v1', graphqlRouter);
// app.use('/api/v1/protected', protectedRouter);

// Language-based
app.get('/', (req: Request, res: Response) => {
  // Use `req.t` to access translations
  res.send(req.t('welcome_message'));
});

// Endpoint to change language
app.get('/set-language/:lng', (req: Request, res: Response) => {
  const { lng } = req.params;
  req.i18n.changeLanguage(lng); // Change language dynamically
  res.send(`Language switched to ${lng}`);
});

// Passport Initialization
app.use(passportConfig.initialize());

// Static Files
app.use(express.static(__dirname));
// Serve static files from the uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 404 and Error Handling
app.use("*", (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error Middleware
app.use(ErrorMiddleware);

export default app;
