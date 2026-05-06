import { db } from "../config/database";
import AppError from "../utils/errorHandler";
import { generateOtp } from "../utils/helpers";
import { getTranslation } from "../utils/translationHelper";
import authService from "../services/auth.service";
import { sendVerificationCode, verifyCode } from "../utils/twillioHandler";

//Test :::::::::: const send tw otp on verify services -
const sendVerifyTwilioOtp = async (lang: string, userBody: Partial<any>): Promise<any> => {
  const { phoneNumber } = userBody;
  try {
    const otpRes = await sendVerificationCode(phoneNumber);
    //  added data for message sending 
    return { success: otpRes?.success, message: getTranslation(lang, "twilio.otp_sent_success") };
  } catch (error) {
    console.error("Error requesting OTP:", error);
    return new AppError(getTranslation(lang, "twilio.otp_sent_error"), 500);
  }
};

// Live :::::::: Send SMS OTP for login will use for live one -----
const sendTwilioOtp = async (lang: string, userBody: Partial<any>): Promise<any> => {
  const { phoneNumber } = userBody;

  if (!phoneNumber) {
    throw new AppError(getTranslation(lang, "twilio.phone_number_required"), 400);
  }

  const otp: any = generateOtp();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // OTP expires in 30 days
  let otpMessage = getTranslation(lang, "twilio.otp_message");

  otpMessage = otpMessage?.replace(`{{OTP_CODE}}`, otp);

  try {
    // Check if the phone number already exists in the OTP table
    const existingOtp = await db?.Otp.findOne({ where: { phoneNumber } });

    if (existingOtp) {
      // Update the existing OTP record
      await db?.Otp.update(
        { otp, expiresAt },
        { where: { phoneNumber } }
      );
    } else {
      // Create a new OTP record
      await db?.Otp.create({
        phoneNumber,
        otp,
        expiresAt,
      });
    }

    // Send the OTP via SMS (commented out for now)
    let message = sendVerifyTwilioOtp(lang, userBody) 
    //  added data for message sending 
    return { success: true, data: message, message: getTranslation(lang, "twilio.otp_sent_success") };
  } catch (error) {
    console.error("Error requesting OTP:", error);
    return new AppError(getTranslation(lang, "twilio.otp_sent_error"), 500);
  }
};


// ******************  It will register user from mobile and user from web as well ******************** //
const verifyOtp = async (lang: string, reqBody: any) => {
  const { phoneNumber, otp, name, merchantId } = reqBody;

  if (!phoneNumber || !otp) {
    return { success: false, message: getTranslation(lang, "twilio.phone_and_otp_required") };
  }

  try {
    //Live: Find the OTP record
    // const otpRecord = await db?.Otp.findOne({
    //   where: {
    //     phoneNumber,
    //     otp,
    //     verified: false,
    //   },
    // });

    //Test: from verify services
    const otpRecord = await verifyCode(phoneNumber, otp);
    console.log("otpRecord :::::::::", otpRecord)

    // Note: for staging by passing 
    // if (!otpRecord?.success) {
    //   return { success: false, message: getTranslation(lang, "twilio.invalid_or_expired_otp") };
    // }

    // ******* will enable once done *********** //
    // if (new Date(otpRecord.expiresAt) < new Date()) {
    //   return { success: false, message: getTranslation(lang, "twilio.otp_expired") };
    // }

    // Mark the OTP as verified
    // otpRecord.verified = true;
    // Live : use for live
    // const otpResp = await otpRecord.save();
    // Test : use for development
    const otpResp = otpRecord;

    let result: any;
          

    // Note: this will be in condition on line `otpResp?.success`
    if (true) {
      // Perform user registration from mobile
     
      if (reqBody?.isMobile) {
        result = await authService.registerOrLoginUserMobile({ phoneNumber, name, merchantId, referralCode: reqBody?.referralCode}, lang);
        if (!result.success && result?.data?.register === true) {
          return {
            success: result?.success,
            message: result.message || getTranslation(lang, "user.created"),
            result
          };
        }
        else {
          return {
            success: result?.success,
            message: result.message || getTranslation(lang, "user logged in"),
            result
          };
        }


      } // Register user from plugins
      else if (reqBody?.isPlugin) {
        result = await authService.registerOrLoginPluginUser({ phoneNumber, name, merchantId }, lang);

        console.log("result :::::::", result)
        if (!result.success) {
          return {
            success: result?.success,
            message: result.message || getTranslation(lang, "general.failure"),
            result
          };
        }
      } else {
        result = await authService.registerOrLoginPluginUser({ phoneNumber, name, merchantId }, lang);
        // ********** Old one **************
        // result = await authService.registerMerchant({ phoneNumber, name }, lang);

        if (!result.success) {
          return {
            success: result?.success,
            message: result.message || getTranslation(lang, "general.failure"),
            result,
          };
        }
      }
    }
    const isWeb = !reqBody?.isMobile || !reqBody?.isPlugin;
    return { success: result?.success, message: isWeb ? getTranslation(lang, "auth.register_success") : getTranslation(lang, "auth.login_success"), ...result };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return { success: false, error: getTranslation(lang, "general.failure") };
  }
};

// ***************** Reset OTP and create it not in OTP table else update the same entry ************** //
const resendOtp = async (lang: string, { phoneNumber }: { phoneNumber: string }) => {
  try {
    // Validate the phone number
    if (!phoneNumber) {
      return { success: false, message: getTranslation(lang, "twilio.phone_number_required") };
    }

    // Find the existing OTP record for the given phone number
    let otpRecord = await db?.Otp.findOne({
      where: { phoneNumber, verified: false },
    });

    if (otpRecord) {
      // If OTP record exists, update it with a new OTP and expiration time
      const otp = generateOtp(); // Generate a new OTP
      otpRecord.otp = otp;
      otpRecord.expiresAt = new Date(Date.now() + 5 * 60 * 1000); // Set expiry to 5 minutes from now
      await otpRecord.save();
    } else {
      // If no OTP record exists, create a new record
      const otp = generateOtp(); // Generate a new OTP
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes

      otpRecord = await db?.Otp.create({
        phoneNumber,
        otp,
        expiresAt,
        verified: false,
      });

      if (!otpRecord) {
        return { success: false, message: getTranslation(lang, "twilio.otp_generation_failed") };
      }
    }

    let otpMessage = getTranslation(lang, "twilio.otp_message");

    otpMessage = otpMessage?.replace(`{{OTP_CODE}}`, otpRecord.otp);

    const userBody = {
      phoneNumber: phoneNumber
    }
    // Send the OTP via SMS
    const smsResponse: any = sendVerifyTwilioOtp(lang, userBody) 
    console.log("smsResponse ::::::::", smsResponse)
    if (!smsResponse) {
      return { success: false, message: getTranslation(lang, "twilio.sms_sending_failed") };
    }

    //  data for local otp test
    return {
      success: true,
      data: smsResponse,
      message: getTranslation(lang, "twilio.otp_sent_success"),
    };
  } catch (error) {
    console.error("Error resending OTP:", error);
    return { success: false, message: getTranslation(lang, "twilio.otp_resend_error") };
  }
};

// Export Services
export default {
  sendTwilioOtp,
  sendVerifyTwilioOtp,
  verifyOtp,
  resendOtp
};
