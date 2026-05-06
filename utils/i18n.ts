import i18n from 'i18next';
import Backend from 'i18next-fs-backend';
import middleware from 'i18next-http-middleware';

i18n
  .use(Backend) // Load translations from JSON files
  .use(middleware.LanguageDetector) // Detect language from request
  .init({
    backend: {
      loadPath: './locales/{{lng}}/translation.json', // Translation files path
    },
    fallbackLng: 'en', // Default language
    preload: ['en', 'ar'], // Load these languages on startup
    detection: {
      order: ['querystring', 'cookie', 'header'], // Detect language from these sources
      caches: ['cookie'], // Cache language in a cookie
    },
    // debug: process.env.NODE_ENV === 'development', // Enable debug logs in development
  });

export default i18n;
