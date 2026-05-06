import { db } from '../models'; // Import your models
import { getTranslation } from '../utils/translationHelper';

export const createCardDetailsService = async (lang: string, reqBody: any) => {
    try {
        const { userId, cardNumber, expiryMonth, expiryYear, cvv } = reqBody;

        // Create a new card details entry
        const cardDetails = await db?.CardDetails.create({
            userId,
            cardNumber,
            expiryMonth,
            expiryYear,
            cvv
        });

        return {
            success: true,
            message: getTranslation(lang, "cardDetails.cardCreated"),
            data: cardDetails.dataValues
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const getAllCardDetailsService = async (lang: string) => {
    try {
        // Fetch all card details
        const cards = await db?.CardDetails.findAll();

        if (cards.length === 0) {
            return { success: false, message: getTranslation(lang, "cardDetails.noCardsFound") };
        }

        return {
            success: true,
            data: cards.map(card => card.dataValues)
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const getCardDetailsByIdService = async (lang: string, cardId: number) => {
    try {
        // Find a specific card by ID
        const card = await db?.CardDetails.findByPk(cardId);

        if (!card) {
            return { success: false, message: getTranslation(lang, "cardDetails.cardNotFound") };
        }

        return { success: true, data: card.dataValues };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const updateCardDetailsService = async (lang: string, cardId: number, reqBody: any) => {
    try {
        const { cardNumber, expiryMonth, expiryYear, cvv } = reqBody;

        // Find the card by ID
        let card = await db?.CardDetails.findByPk(cardId);

        if (!card) {
            return { success: false, message: getTranslation(lang, "cardDetails.cardNotFound") };
        }

        // Update card details
        card.cardNumber = cardNumber ?? card.cardNumber;
        card.expiryMonth = expiryMonth ?? card.expiryMonth;
        card.expiryYear = expiryYear ?? card.expiryYear;
        card.cvv = cvv ?? card.cvv;

        await card.save();

        return { success: true, message: getTranslation(lang, "cardDetails.cardUpdated"), data: card.dataValues };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const deleteCardDetailsService = async (lang: string, cardId: number) => {
    try {
        // Find the card by ID
        const card = await db?.CardDetails.findByPk(cardId);

        if (!card) {
            return { success: false, message: getTranslation(lang, "cardDetails.cardNotFound") };
        }

        // Delete the card
        await card.destroy();

        return { success: true, message: getTranslation(lang, "cardDetails.cardDeleted") };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};
