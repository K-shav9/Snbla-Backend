import { db } from '../models'; // Import your models
import { getTranslation } from '../utils/translationHelper';

export const createBusinessInquiryService = async (lang: string, reqBody: any) => {
    try {
        const { fullName, email, phoneNumber, industry } = reqBody;

        // Create a new business inquiry entry
        const businessInquiry = await db?.BusinessInquiry.create({
            fullName,
            email,
            phoneNumber,
            industry
        });

        return {
            success: true,
            message: getTranslation(lang, "general.inquiryCreated"),
            data: businessInquiry.dataValues
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};
// ******** Subscribe newsletter ************** //
export const subscribeNewsLetterService = async (lang: string, reqBody: any) => {
    try {
        const { email } = reqBody;
        const existingEmail:any = await  db?.NewsletterSubscriber?.findOne({where: {email: email}});
        if(existingEmail) {
            return {
                success: true,
                message: getTranslation(lang, "newsletter.alreadySubscribed"),
                data: {}
            };
        }
        // Create a new business inquiry entry
        const businessInquiry = await db?.NewsletterSubscriber.create({
            email,
        });

        return {
            success: true,
            message: getTranslation(lang, "newsletter.subscriptionSuccess"),
            data: businessInquiry.dataValues
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "newsletter.subscriptionFailed") };
    }
};

export const getAllBusinessInquiriesService = async (lang: string) => {
    try {
        // Fetch all business inquiries
        const inquiries = await db?.BusinessInquiry.findAll();

        if (inquiries.length === 0) {
            return { success: false, message: getTranslation(lang, "general.noInquiriesFound") };
        }

        return {
            success: true,
            data: inquiries.map(inquiry => inquiry.dataValues)
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const getBusinessInquiryByIdService = async (lang: string, inquiryId: number) => {
    try {
        // Find a specific inquiry by ID
        const inquiry = await db?.BusinessInquiry.findByPk(inquiryId);

        if (!inquiry) {
            return { success: false, message: getTranslation(lang, "general.inquiryNotFound") };
        }

        return { success: true, data: inquiry.dataValues };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const updateBusinessInquiryService = async (lang: string, inquiryId: number, reqBody: any) => {
    try {
        const { fullName, email, phoneNumber, industry } = reqBody;

        // Find the inquiry by ID
        let inquiry = await db?.BusinessInquiry.findByPk(inquiryId);

        if (!inquiry) {
            return { success: false, message: getTranslation(lang, "general.inquiryNotFound") };
        }

        // Update inquiry details
        inquiry.fullName = fullName ?? inquiry.fullName;
        inquiry.email = email ?? inquiry.email;
        inquiry.phoneNumber = phoneNumber ?? inquiry.phoneNumber;
        inquiry.industry = industry ?? inquiry.industry;

        await inquiry.save();

        return { success: true, message: getTranslation(lang, "general.inquiryUpdated"), data: inquiry.dataValues };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const deleteBusinessInquiryService = async (lang: string, inquiryId: number) => {
    try {
        // Find the inquiry by ID
        const inquiry = await db?.BusinessInquiry.findByPk(inquiryId);

        if (!inquiry) {
            return { success: false, message: getTranslation(lang, "general.inquiryNotFound") };
        }

        // Delete the inquiry
        await inquiry.destroy();

        return { success: true, message: getTranslation(lang, "general.inquiryDeleted") };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};
