import { Request, Response } from "express";
import { catchAsyncError } from "../middleware/catchAsyncError";
import {
    createBusinessInquiryService,
    getAllBusinessInquiriesService,
    getBusinessInquiryByIdService,
    updateBusinessInquiryService,
    deleteBusinessInquiryService,
    subscribeNewsLetterService
} from "../services/businessInquiry.service";

// Create Business Inquiry
export const createInquiry = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const response = await createBusinessInquiryService(lang, req.body);
    return res.status(response.success ? 201 : 400).json(response);
});
// Subscribe Business Inquiry
export const subscribeController = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const response = await subscribeNewsLetterService(lang, req.body);
    return res.status(response.success ? 201 : 400).json(response);
});

// Get All Business Inquiries
export const getAllInquiries = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const response = await getAllBusinessInquiriesService(lang);
    return res.status(response.success ? 200 : 404).json(response);
});

// Get Business Inquiry by ID
export const getInquiryById = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { inquiryId } = req.params;
    const response = await getBusinessInquiryByIdService(lang, Number(inquiryId));
    return res.status(response.success ? 200 : 404).json(response);
});

// Update Business Inquiry
export const updateInquiry = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { inquiryId } = req.params;
    const response = await updateBusinessInquiryService(lang, Number(inquiryId), req.body);
    return res.status(response.success ? 200 : 404).json(response);
});

// Delete Business Inquiry
export const deleteInquiry = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    const { inquiryId } = req.params;
    const response = await deleteBusinessInquiryService(lang, Number(inquiryId));
    return res.status(response.success ? 200 : 404).json(response);
});
