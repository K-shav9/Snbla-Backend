import { Request, Response } from "express";
import { catchAsyncError } from "../middleware/catchAsyncError";
import twilioService from "../services/twilio.service";
import fcmService from "../services/fcm.service";
import { sendVerificationCode, verifyCode } from "../utils/twillioHandler";

const sendOtp = catchAsyncError(async (req: Request, res: Response) => {
    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }   
    // Note: Commented is for live 
    const otpRes:any = { success: true, message: "Otp send successfully" }; //await twilioService.sendVerifyTwilioOtp(lang, req.body) // await twilioService.sendTwilioOtp(lang, req.body);
    return res.status(201).json({
        success: otpRes?.success,
        message: otpRes?.message,
        ...otpRes,
    });

});

const verifyTwOtp = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const { phoneNumber, otp } = req.body;
    const otpRes = await verifyCode(phoneNumber, otp);

    return res.status(201).json({
        ...otpRes
    });
});
const requestTwOtp = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const { phoneNumber } = req.body;
    console.log("phoneNumber ::::::;", phoneNumber, req.body)
    const otpRes = await sendVerificationCode(phoneNumber);
    console.log("res ::::::;", otpRes)
    return res.status(201).json({
        ...otpRes
    });
});

const verifyOtp = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const { fcm_token, device, deviceType, deviceOSVersion, deviceModel, deviceManufacturer, appVersion, appVersionName, platform  }:any = req.body
    // Live : we will use once live 
    const otpRes = await twilioService.verifyOtp(lang, req.body);

    const notifyData = {
        user_id: otpRes?.result?.data?.id, // Matches model
        device_id: fcm_token, // Matches model
        device_name: device, // Correct field name
        device_type: deviceType, // Ensure correct device type
        fcm_token: fcm_token, // Matches model
        device_os_version: deviceOSVersion, // Added
        device_model: deviceModel, // Added
        device_manufacturer: deviceManufacturer, // Added
        app_version: appVersion, // Added
        app_version_name: appVersionName, // Added
        platform: platform, // Added
        language: lang, // Added
    };
    
    // Save or update the FCM token for notifications
    if (otpRes?.success && req?.body?.isMobile && fcm_token) {
        await fcmService.saveOrUpdateFcmTokenService(lang, notifyData);
    }
    

    // save or update the fcm token for notifications
    // (otpRes?.success && req?.body?.isMobile && fcm_token) && await fcmService.saveOrUpdateFcmTokenService(lang, notifyData);
    
    if(otpRes?.success) {
        if(otpRes?.result) {
            return res.status(201).json({
                ...otpRes?.result
            });
        }
        return res.status(201).json({
            ...otpRes
        });
    } return res.status(201).json({
        ...otpRes
    });
});

const resendMobileOtp = catchAsyncError(async (req: Request, res: Response) => {
    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }   
     
    // Note: Commented is for live
    const otpRes = { success: true, message: "Otp resend successfully" }; //await twilioService.sendVerifyTwilioOtp(lang, req.body) // await twilioService.resendOtp(lang, req.body);

    return res.status(201).json({
        ...otpRes
    });
});


export {
  sendOtp,
  verifyOtp,
  verifyTwOtp,
  requestTwOtp,
  resendMobileOtp
}