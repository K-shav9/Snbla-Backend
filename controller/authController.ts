import { Request, Response } from "express";
import { db } from "../config/database";
import constant from "../constant";
import { catchAsyncError } from "../middleware/catchAsyncError";
import authService from "../services/auth.service";
import dbServices from "../services/db.services";
import AppError from "../utils/errorHandler";
import { getTranslation } from "../utils/translationHelper";
import { generateToken, verifyToken } from "../services/token.service";
import { emailService } from "../utils/smtpHandler";
import fcmService from "../services/fcm.service";
import { getSignedUrl } from "../utils/s3Upload";

// Register user with role email and password
const registerUser = catchAsyncError(async (req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified

  const user = await authService.createUser(lang, req.body);

  return res.status(201).json({
    success: true,
    message: getTranslation(lang, "user.created"),
    data: { user },
  });
});

// Create user without email password
const createUser = catchAsyncError(async(req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const body: any = req?.body;
  body.roleId = 3;
  const user = await authService.createUser(lang, body);
  const token = await generateToken(user);

  const to = "maheshvar.smartdata@gmail.com";
  const subject = "Set Up Your SNBLA Account Password";
  const url = `${process.env.webURL}/setup-password?token=${token}`; // Replace with your actual setup password URL
  
  const text = `Welcome to SNBLA! Please use the following link to set up your account password: ${url}. This link is valid for 5 minutes. If you did not request this, please ignore this email.`;
  const html = `
    <p>Welcome to SNBLA!</p>
    <p>Please use the following link to set up your account password:</p>
    <p><a href="${url}" target="_blank">${url}</a></p>
    <p>This link is valid for <b>5 minutes</b>. If you did not request this, please ignore this email.</p>
  `;

  const response = await emailService.sendEmail(to, subject, text, html);
  console.log(response);

  if(response) {
    res.status(constant.msgCode.successCode).json({
      success: constant.msgType.successStatus,
      message: constant.msg.userAdded,
      token,
      data: user,
    });
  } else {
    res.status(constant.msgCode.successCode).json({
      success: constant.msgType.failedStatus,
      message: "Something went wrong!",
      data: {},
    });
  }
})


// *****************  Verify token from email and create new password from token ************************
export const createPassword = catchAsyncError(
  async (req: Request, res: Response) => {
    const { token, password } = req.body;
    const decoded: any =await verifyToken(token)
  
    const updateDate: any = {
      password,
      isPasswordSetup: true,
    };
    const user = await dbServices?.findById(
      db?.Admin,
      decoded?.id
    );
    await user.update(updateDate)
    res.status(constant.msgCode.successCode).json({
      success: constant.msgType.successStatus,
      message: constant.msg.createPassword,
      data: user.toSafeObject(),
    });
  }
);

// login with email password
const loginUser = catchAsyncError(async (req: Request, res: Response) => {
  let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
    lang = 'en';
  }
    const { email, password } = req.body;
  const { token, user } = await authService.loginService(lang, email, password);

  let merchant:any;
  if(token) {
    merchant = await db?.Merchant?.findOne({where: {
      userId: user?.id
    }})
  }

  res.status(200).json({
    success: true,
    message: getTranslation(lang, "auth.login_success"),
    token,
    data: {
      ...user,
      merchant
    }
  });
});
// admin login with email password
const loginAdmin = catchAsyncError(async (req: Request, res: Response) => {
  let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
    lang = 'en';
  }
  
  const { email, password } = req.body;
  const isAdmin =true;
  const { token, user } = await authService.loginService(lang, email, password, isAdmin);

  res.status(200).json({
    success: true,
    message: getTranslation(lang, "auth.login_success"),
    token,
    data: user
  });
});

// login with otp
const loginWithOtp = catchAsyncError(async (req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const { phoneNumber, otp, role } = req.body; // Assuming 'lang' is passed in the request body

  let payload = { 
    phoneNumber: phoneNumber, 
    otp
  }
  let otpVerificationResult:any;
  // Validate OTP for user only 
  // if(role === 3){
    otpVerificationResult = await authService.loginWithOtp(lang, payload);
  
    if (!otpVerificationResult.success) {
      return res.status(400).json({
        success: false,
        message: otpVerificationResult.message || getTranslation(lang, "auth.invalid_or_expired_otp"),
      });
    }
  // } else {
  //   return res.status(401).json({
  //     success: false,
  //     message: getTranslation(lang, "auth.invalid_or_expired_otp"),
  //   });
  // }

  const { token, data } = otpVerificationResult;


  const notifyData = {
    userId:data?.id,
    title:"Login",
    message:"User Login Successfully"
    }

  await fcmService.createNotificationService(lang,notifyData);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "auth.login_success"),
    token,
    data: data,
  });
});


const logoutUser = catchAsyncError(async (req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const user:any = req?.user;
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(400).json({ success: false, message: 'No token provided' });
  const result = await authService.logoutUserService(lang, user, token)
  res.status(200).json(result)
});

const logoutAllDevices = catchAsyncError(async (req: Request, res: Response) => {
  const user:any = req?.user;
  if (!user?.id) {
    return res.status(400).json({ success: false, message: 'User ID is missing' });
  }
  const result = await authService.logoutAllDevicesService(user.id);
  res.status(200).json(result);
});


const changePassword = catchAsyncError(async (req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { oldPassword, newPassword } = req.body;
  const user:any = req?.user;
  const data = await authService.changePasswordService(lang, user?.id, oldPassword, newPassword);
  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.changePassword,
    data
  });
});

const myProfile = catchAsyncError(async (req: Request, res: Response) => {
  const user: any = req.user;

  const merchant:any = user?.roleId=== 2 ? await db?.Merchant?.findOne({where: {
    userId: user?.id
  }}) : {}

  const userNotifications:any = user?.roleId=== 3 ? await db?.UserNotification?.findOne({where: {
    userId: user?.id
  }}) : {}


  const signedImg = user?.profilePhoto ? await getSignedUrl(user.profilePhoto) : ""
  const userResp:any =  {
    ...user, 
    merchant:{ 
      ...merchant?.dataValues,
      brandLogo: merchant?.dataValues?.brandLogo ? await getSignedUrl(merchant?.dataValues?.brandLogo) : "",
      delegationLetter: merchant?.dataValues?.delegationLetter ? await getSignedUrl(merchant?.dataValues?.delegationLetter) : "",
      crCertificate: merchant?.dataValues?.crCertificate ? await getSignedUrl(merchant?.dataValues?.crCertificate) : "",
      vatCertificate: merchant?.dataValues?.vatCertificate ? await getSignedUrl(merchant?.dataValues?.vatCertificate) : "",
      bankCertificate: merchant?.dataValues?.bankCertificate ? await getSignedUrl(merchant?.dataValues?.bankCertificate) : ""
    }
  }
  userResp.profilePhoto = userResp.profilePhoto ? signedImg : null
  userResp.notifications = userNotifications?.dataValues;
  // Send the response
  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.profileFetch,
    data: userResp
  });
});

// update profile
const updateProfile = catchAsyncError(async (req: any, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const userId = req.user.id;
  const profilePhoto=req?.file
  let userBody = {
    ...req?.body,
    roleId: req.user.roleId
  }
  const { fcm_token, device, deviceType, deviceOSVersion, deviceModel, deviceManufacturer, appVersion, appVersionName, platform  }:any = req.body

  const user:any = await authService.updateProfileService(lang, userId, userBody, profilePhoto);

   const notifyData = {
          user_id: user?.data?.id, //  Matches model
          device_id: fcm_token, // Matches model
          device_name: device, //  Correct field name
          device_type: deviceType, //  Ensure correct device type
          fcm_token: fcm_token, //  Matches model
          device_os_version: deviceOSVersion, //  Added
          device_model: deviceModel, // Added
          device_manufacturer: deviceManufacturer, // Added
          app_version: appVersion, // Added
          app_version_name: appVersionName, // Added
          platform: platform, // Added
          language: lang, // Added
      };
      
      // Save or update the FCM token for notifications
      if (user?.success && fcm_token) {
          const fcmTokenRes = await fcmService.saveOrUpdateFcmTokenService(user, notifyData);
          console.log("fcmTokenRes ::::", fcmTokenRes)
      }

  const userDetails: any = {
    ...user?.data
  }

  if (user?.success) {
    userDetails.profilePhoto = user?.data?.profilePhoto && await getSignedUrl(user?.data?.profilePhoto)
  }

  // Send the response
  res.status(constant.msgCode.successCode).json({
    success: user?.success,
    message: user?.message,
    user: userDetails
  });
});

// update user profile
const updateUserProfile = catchAsyncError(async (req: any, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const userId = req.params.id;
  const profilePhoto={}
  const user = await authService.updateProfileService(lang, userId, req?.body, profilePhoto);
  // Send the response
  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: user?.message,
    user: user?.data
  });
});

//*******forgot password - to reset password before login - sent mail with access token ****** //
const forgotPassword = catchAsyncError(async (req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { email } = req.body;
  const user: any = await authService.resetPasswordService(lang, email);
  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.passwordChangeEmail,
    data: user
  });
});


// ******** Change password based on access token and password ************ //
const resetPassword = catchAsyncError(async (req: any, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { password } = req.body
  const user:any = req.user?.userData;
  console.log("user ::::::::", user?.userData)
  
  const data = await authService.resetPasswordUpdateService(lang, user, password);
  
  // Mark the token as used in the PasswordResetToken table
  // await req.user.resetTokenEntry.update({ used: true });
  
  res.status(constant.msgCode.successCode).json({
    success: constant.msgType.successStatus,
    message: constant.msg.resetPassword,
    data,
  });
});


// ******** Delete User ********* //
const deleteUser = catchAsyncError(async (req: any, res: Response) => {
  // const userId:any = req?.user; // will use later on
  const { id } = req.params;
  let userId:any;
  if(req?.user?.roleId === 3) {
    userId = req?.user?.id
  } else if(req?.user?.roleId === 1) {
    userId = id;
  }
  // const getUser = await userService?.getUserAdminByIdService(id)
  let userDB = db?.User;
  const deletedUser = await dbServices.removeDocumentById(userDB, userId)
  if (!deletedUser) throw new AppError("Couldn't delete", 400)
  res.status(constant.msgCode.successCode).json({
    success: true,
    message: "User deleted successfully"
  })
});



export {
  loginUser,
  loginWithOtp,
  registerUser,
  logoutUser,
  myProfile,
  updateProfile,
  createUser,
  changePassword,
  forgotPassword,
  resetPassword,
  deleteUser,
  logoutAllDevices,
  updateUserProfile,
  loginAdmin,
  
}