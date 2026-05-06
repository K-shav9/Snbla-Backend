import { Request, Response } from "express";
import { catchAsyncError } from "../middleware/catchAsyncError";
import {
    createFAQService,
    getAllFAQsService,
    getFAQByIdService,
    updateFAQService,
    deleteFAQService
} from "../services/faq.service";

// Create FAQ
export const createFAQ = catchAsyncError(async (req: Request, res: Response) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const response = await createFAQService(lang, req.body);
    return res.status(response.success ? 201 : 400).json(response);
});

// Get All FAQs
export const getAllFAQs = catchAsyncError(async (req: Request, res: Response) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const response = await getAllFAQsService(lang);
    return res.status(response.success ? 200 : 404).json(response);
});

// Get FAQ by ID
export const getFAQById = catchAsyncError(async (req: Request, res: Response) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { faqId } = req.params;
    const response = await getFAQByIdService(lang, Number(faqId));
    return res.status(response.success ? 200 : 404).json(response);
});

// Update FAQ
export const updateFAQ = catchAsyncError(async (req: Request, res: Response) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { faqId } = req.params;
    const response = await updateFAQService(lang, Number(faqId), req.body);
    return res.status(response.success ? 200 : 404).json(response);
});

// Delete FAQ
export const deleteFAQ = catchAsyncError(async (req: Request, res: Response) => {
    const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { faqId } = req.params;
    const response = await deleteFAQService(lang, Number(faqId));
    return res.status(response.success ? 200 : 404).json(response);
});