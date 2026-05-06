import 'i18next';
import 'i18next-http-middleware';

declare module 'i18next' {
  interface CustomTypeOptions {
    returnNull: false; // Ensure non-translated keys return empty strings
  }
}

declare global {
  namespace Express {
    interface Request {
      t: i18n.TFunction; // Add type for the `t` function
    }
  }
}
