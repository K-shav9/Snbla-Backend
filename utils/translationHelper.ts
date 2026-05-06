import path from "path";
import fs from "fs";
// import '../locales/en'

/**
 * Get the translated message based on the language and key.
 * @param lang - Language code (e.g., "en", "ar").
 * @param key - Translation key (e.g., "general.success").
 * @param params - Optional parameters to replace placeholders in the message.
 * @returns The translated message.
*/
export const getTranslation = (lang: string, key: string, params: Record<string, string | number> = {}): string => {
const translationsPath = path.join(__dirname, `../locales/${lang}/translation.json`);
const translations = JSON.parse(fs.readFileSync(translationsPath, "utf-8"));
  const keys = key.split(".");
  let translation = translations;

  for (const k of keys) {
    if (translation && typeof translation === "object") {
      translation = translation[k];
    } else {
      return key; // Return the key if no translation is found
    }
  }

  // Replace placeholders (e.g., {min}, {max})
  if (typeof translation === "string") {
    return translation.replace(/{(\w+)}/g, (_, placeholder) => String(params[placeholder] || `{${placeholder}}`));
  }

  return key;
};
