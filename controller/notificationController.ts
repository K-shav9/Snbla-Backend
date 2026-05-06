import { Request, Response } from "express";
import { catchAsyncError } from "../middleware/catchAsyncError";
// import twilioService from "../services/twilio.service";

const addController = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    // const otpRes = await twilioService.verifyOtp(lang, req.body);
    
    return res.status(201).json({
        // ...otpRes
    });
});


export {
  addController
}