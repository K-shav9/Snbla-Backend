import { db } from '../models'; // Import your models
import { getTranslation } from '../utils/translationHelper';

export const createFAQService = async (lang: string, reqBody: any) => {
    try {
        const { title_en, answer_en, title_ar, answer_ar } = reqBody;

        // Create a new FAQ entry
        const faq = await db?.Faq.create({
            title_en,
            answer_en,
            title_ar,
            answer_ar,
        });

        return {
            success: true,
            message: getTranslation(lang, "general.faqCreated"),
            data: faq.dataValues,
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const getAllFAQsService = async (lang: string) => {
    try {
        // Fetch all FAQs
        const faqs = await db?.Faq.findAll();

        if (faqs.length === 0) {
            return { success: false, message: getTranslation(lang, "general.noFAQsFound") };
        }

        // Map the FAQs to include only the relevant language fields
        const data = faqs.map((faq) => ({
            id: faq.id,
            title: lang === "ar" ? faq.title_ar : faq.title_en,
            answer: lang === "ar" ? faq.answer_ar : faq.answer_en,
        }));

        return {
            success: true,
            data,
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const getFAQByIdService = async (lang: string, faqId: number) => {
    try {
        // Find a specific FAQ by ID
        const faq = await db?.Faq.findByPk(faqId);

        if (!faq) {
            return { success: false, message: getTranslation(lang, "general.faqNotFound") };
        }

        // Return the relevant language fields
        const data = {
            id: faq.id,
            title: lang === "ar" ? faq.title_ar : faq.title_en,
            answer: lang === "ar" ? faq.answer_ar : faq.answer_en,
        };

        return { success: true, data };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const updateFAQService = async (lang: string, faqId: number, reqBody: any) => {
    try {
        const { title_en, answer_en, title_ar, answer_ar } = reqBody;

        // Find the FAQ by ID
        let faq = await db?.Faq.findByPk(faqId);

        if (!faq) {
            return { success: false, message: getTranslation(lang, "general.faqNotFound") };
        }

        // Update FAQ details
        faq.title_en = title_en ?? faq.title_en;
        faq.answer_en = answer_en ?? faq.answer_en;
        faq.title_ar = title_ar ?? faq.title_ar;
        faq.answer_ar = answer_ar ?? faq.answer_ar;

        await faq.save();

        return { success: true, message: getTranslation(lang, "general.faqUpdated"), data: faq.dataValues };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const deleteFAQService = async (lang: string, faqId: number) => {
    try {
        // Find the FAQ by ID
        const faq = await db?.Faq.findByPk(faqId);

        if (!faq) {
            return { success: false, message: getTranslation(lang, "general.faqNotFound") };
        }

        // Delete the FAQ
        await faq.destroy();

        return { success: true, message: getTranslation(lang, "general.faqDeleted") };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};