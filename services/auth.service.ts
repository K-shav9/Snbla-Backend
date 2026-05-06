import bcrypt from 'bcrypt';
import AppError from "../utils/errorHandler";
import { generateToken } from "./token.service";
import { db } from "../config/database";
import { AdminAttributes } from "../types/model";
import { getTranslation } from "../utils/translationHelper";
import { emailService } from '../utils/smtpHandler';
import userService from './user.service';
import { uploadToS3 } from '../utils/s3Upload';
import { generateReferralCode } from '../utils/helpers';
import { createReferralCreditTransaction, createReferralTransaction, processReferral, processReferralPayment } from './referral.service';
import userNotificationsService from './userNotifications.service';
// const saltRounds: number = parseInt(process.env.BCRYPT_SALTROUNDS as string) || 10;

// Create User with number and name 
const createUser = async (lang: string, userBody: Partial<AdminAttributes>): Promise<AdminAttributes> => {
  if(userBody?.roleId === 1) {
    const existingUser = await db?.Admin.findOne({ where: { email: userBody.email } });
    if (existingUser) {
      throw new AppError(getTranslation(lang, "user.email_taken"), 400);
    }
    let roleId = userBody?.roleId || 1;
  
    const admin = await db?.Admin.create({ ...userBody, roleId });
    return admin?.toSafeObject();
  } else {
    const existingUser = await db?.User.findOne({ where: { mobileNumber: userBody.mobileNumber } });
    if (existingUser) {
      throw new AppError(getTranslation(lang, "user.phone"), 400);
    }
    
    // ******** not is use now **************** //
    // if(userBody?.roleId === 2 && userBody?.activateAccount ){
    //     const defaultPassword = "SNBLA@2025"; // Replace this with your actual default password
    //     userBody.password = defaultPassword;
      
    //     const to = userBody?.email;
    //     const subject = "Your SNBLA Account Default Password";
    //     const text = `Welcome to SNBLA! Your default account password is: ${defaultPassword}. Please use it to log in to your account. You can change your password later after logging in. If you did not request this, please ignore this email.`;

    //     const html = `
    //       <p>Welcome to SNBLA!</p>
    //       <p>Your default account password is: <b>${defaultPassword}</b>.</p>
    //       <p>Please use it to log in to your account. You can change your password later after logging in.</p>
    //       <p>If you did not request this, please ignore this email.</p>
    //     `;

      
    //     const response = await emailService.sendEmail(to, subject, text, html);
    //     console.log("Email response :::::::::::",response);      
    // }
    let roleId = userBody?.roleId || 2;
    if(userBody?.isUser) {
      roleId = 3;
    }
    const user = await db?.User.create({ ...userBody, roleId });
    
    return user?.toSafeObject();
  }
};

const loginWithOtp = async (lang: string, reqBody: any) => {
  const { phoneNumber, otp } = reqBody;

  console.log("phoneNumber, otp :::::::", phoneNumber, otp);

  // Validate input
  if (!phoneNumber || !otp) {
    return { success: false, message: getTranslation(lang, "twilio.phone_and_otp_required") };
  }

  // try {
    // Find the OTP record
    const otpRecord: any = await db?.Otp.findOne({
      where: {
        phoneNumber: phoneNumber,
        otp: otp,
        verified: false,
      },
    });

    if(!otpRecord) {
      return { success: false, message: getTranslation(lang, "twilio.invalid_or_expired_otp") };
    }

    // Check if OTP record exists
    if (otpRecord?.Otp?.dataValues?.phoneNumber === '') {
      console.log("Otp record not found !!!!!!!", otpRecord?.Otp, otpRecord?.Otp?.dataValues?.phoneNumber)
      return { success: false, message: getTranslation(lang, "twilio.invalid_or_expired_otp") };
    }

    // Check OTP expiry -------------------
    // if (new Date(otpRecord.expiresAt) < new Date()) {
    //   return { success: false, message: getTranslation(lang, "twilio.otp_expired") };
    // }

    // Mark the OTP as verified -----------------
    // otpRecord.verified = false;
    // const otpResp = await otpRecord.save();
    const otpResp = await db?.Otp.update(
      { 
        ...otpRecord 
      },
      { where: { id: otpRecord.id } }
    );

    console.log("otpResp ::::::::::;", otpResp);

    if (!otpResp) {
      return { success: false, message: getTranslation(lang, "twilio.otp_verified_error") };
    }

    // Check if the user exists
    const user: any = await db?.User.findOne({
      where: { mobileNumber: phoneNumber },
    });

    console.log("user ::::::::::;", user);

    if (!user) {
      return { success: false, message: getTranslation(lang, "auth.user_not_found") };
    }

    // Generate a login token (e.g., JWT)
    const token = await generateToken({ id: user?.id, phoneNumber: user?.mobileNumber, name: user?.name, roleId: user?.roleId });

    // Save the token in the database
    const tokenCreate = await db?.Token.create({
      token,
      userId: user?.id,
      adminId: null
    });

    console.log("tokenCreate ::::::::::;", tokenCreate);

    // Return success response with token
    if(tokenCreate) {
      return {
        success: true,
        message: getTranslation(lang, "auth.login_success"),
        token,
        data: user.toSafeObject(),
      };
    }
  // } catch (error) {
  //   console.error("Error in loginWithOtp ::::::::", error);
  //   return { success: false, message: getTranslation(lang, "auth.login_failed") };
  // }
};



// Helper function for merchant registration
const registerMerchant = async ({phoneNumber, name}: any, lang: string) => {
  try {
    // Replace with your merchant registration logic
    const merchant = await db?.User.create({ mobileNumber: phoneNumber, roleId: 3, name: name });

    if (!merchant) {
      return { success: false, message: getTranslation(lang, "general.failure") };
    }
    // Generate a token for the newly registered user
    const token = await generateToken({ id: merchant.id, phoneNumber: merchant.mobileNumber, name: merchant.name, roleId: merchant?.roleId });
    // Save the token in the database
    await db?.Token.create({
      token,
      userId: merchant?.id,
      adminId: null
    });

    const result = {
      success: true,
      message: getTranslation(lang, "auth.register_success"),
      token,
      data: merchant.toSafeObject(), // Ensure sensitive fields like `password` are excluded
    };
    return result;
  } catch (error) {
    console.error("Error registering merchant:", error);
    return { success: false, message: getTranslation(lang, "general.failure") };
  }
};

// Helper function for user registration or login
const registerOrLoginUserMobile = async ({ phoneNumber, name, merchantId, referralCode }: any, lang: string) => {
  try {
    // Check if the user already exists
    let user:any = await db?.User.findOne({ where: { mobileNumber: phoneNumber } });

  
    if (user) {
      // If user exists, generate a login token
      const token = await generateToken({ id: user.id, phoneNumber: user.mobileNumber, name: user.name, roleId: user?.roleId });
      // create relation for redeemption of wallet amount
      if (merchantId) {
        const [relation, created] = await db?.UserRelation.findOrCreate({
          where: { userId: Number(user?.dataValues?.id), merchantId: merchantId },
          defaults: { userId: Number(user?.dataValues?.id), merchantId: merchantId }
        });
        console.log("relation, created ::::::::", relation?.dataValues, created);
      }
      // Save the ∂token in the database
       await db?.Token.create({
        token,
        userId: user?.id,
        // merchantId: merchantId
      });
      
      return {
        success: true,
        message: getTranslation(lang, "auth.login_success"),
        token,
        referralCode,
        data: user.toSafeObject(), // Ensure sensitive fields like `password` are excluded
      };
    }

 
    const NewreferralCode = generateReferralCode();
    // If user doesn't exist, create a new user

    let invalidReferralCode=false;
    if (!referralCode) {
      user = await db?.User.create({
        referralCode: NewreferralCode,
        mobileNumber: phoneNumber,
        roleId: 3, // Assign the role of "Merchant"
        name: name,
        // merchantId: merchantId
      });
      if (user) {
        await db?.ReferralMaster.create({
          userId: user.id,
          referralCode: user?.referralCode
        })
        const existingNotification = await userNotificationsService.getUserNotification(user.id);
        
            let notification:any;
            const payload:any = {
              userId: user.id,
              generalNotifications: true,
              enablePushNotification: true,
              transactions: true,
              goalUpdates: true,
              partnerOffer: true,
              completedGoals: true,
              rewardProgress: true
            }
            if (existingNotification?.data) {
                // Update existing notification
                notification = await userNotificationsService.updateUserNotification(user.id, payload);
            } else {
                // Create new notification
              notification = await userNotificationsService.createUserNotification(payload);
            }
            console.log("notification ::::::::::", notification?.data?.dataValues)
      }

    } else {
      try {
        // Validate the referral code in processReferral
        const referrerId = await processReferral({ referralCode });

        // in case referral code is invalid 
        if(!referrerId) {
          user = await db?.User.create({
            mobileNumber: phoneNumber,
            roleId: 3, // Assign the role of "Merchant"
            name: name,
            referralCode: NewreferralCode,
            // referredBy: referrerId
          });
          await db?.ReferralMaster.create({
            userId: user.id,
            referralCode: user?.referralCode
          })
          invalidReferralCode=true;
        }

        console.log("referrerId :::::::", referrerId);
        // Create the new user only after referral validation
        user = await db?.User.create({
          mobileNumber: phoneNumber,
          roleId: 3, // Assign the role of "Merchant"
          name: name,
          referralCode: NewreferralCode,
          referredBy: referrerId
        });
        await db?.ReferralMaster.create({
          userId: user.id,
          referralCode: user?.referralCode
        })

        console.log("check the difference ::::::", user?.id, referrerId)
        const referTrasPayload:any = {
          referralCode,
          referral_claimed_by: user?.id,
          referral_owner_id: referrerId
        }

        // create referral transaction
        const referTrans:any = await createReferralTransaction(lang, referTrasPayload);
        // referral credit 
        const referCredPayload:any = {
          referralCode,
          user_id: user?.id,
          referTrans: referTrans?.data?.referralTransaction || referTrans?.data
        }
        // create referral transaction
        const referCred:any = await createReferralCreditTransaction(lang, referCredPayload);


        if (!user) {
          return { success: false, message: getTranslation(lang, "user.failed") };
        }

        const existingNotification = await userNotificationsService.getUserNotification(user.id);

        let notification: any;
        const payload: any = {
          userId: user.id,
          generalNotifications: true,
          enablePushNotification: true,
          transactions: true,
          goalUpdates: true,
          partnerOffer: true,
          completedGoals: true,
          rewardProgress: true
        }
        if (existingNotification?.data) {
          // Update existing notification
          notification = await userNotificationsService.updateUserNotification(user.id, payload);
        } else {
          // Create new notification
          notification = await userNotificationsService.createUserNotification(payload);
        }
        console.log("notification ::::::::::", notification)
        // Process referral payments after creating the new user
        // const referralResult = await processReferralPayment({ referrerId, refereeId: user.id });

        // console.log("Referral processing result:", referralResult);
      } catch (error) {
        console.error("Error in referral validation:", error);
        return { success: false, message: "Something went wrong during referral processing." };
      }
    }
 

    // create relation for redeemption of wallet amount
    if (merchantId) {
      const [relation, created] = await db?.UserRelation.findOrCreate({
        where: { userId: Number(user?.dataValues?.id), merchantId: merchantId },
        defaults: { userId: Number(user?.dataValues?.id), merchantId: merchantId }
      });
      console.log("relation, created ::::::::", relation?.dataValues, created);
    }
    // Generate a token for the newly registered user
    const token = await generateToken({ id: user.id, phoneNumber: user.mobileNumber, name: user.name, roleId: user?.roleId });

    // Save the token in the database
    await db?.Token.create({
      token,
      userId: user?.id,
      // merchantId: merchantId
    });

  
    if (!user) {
      return { success: false, message: getTranslation(lang, "user.not_found") };
    }
    
    user.dataValues.register = true

    return {
      success: true,
      message: invalidReferralCode ? getTranslation(lang, "auth.register_code_success") :getTranslation(lang, "auth.register_success"),
      token,
      data: user.toSafeObject(),
    };
  } catch (error) {
    console.error("Error during user registration or login:", error);
    return { success: false, message: getTranslation(lang, "validation.something_wrong") };
  }
};

// Helper function for user registration or login plugins
const registerOrLoginPluginUser = async ({ phoneNumber, name, merchantId, isPlugin }: any, lang: string) => {
  try {
    // Check if the user already exists
    let user = await db?.User.findOne({ where: { mobileNumber: phoneNumber } });
    // for plugins only
    if(!user && isPlugin) {
      return { success: false, message: getTranslation(lang, "user.not_found") };
    }

    const referralCode = generateReferralCode();
    if (user) {
      // If user exists, generate a login token
      const token = await generateToken({ id: user.id, phoneNumber: user.mobileNumber, name: user.name, roleId: user?.roleId });

      // Save the token in the database
       await db?.Token.create({
        token,
        userId: user?.id,
      });

      // create relation for redeemption of wallet amount
      if(merchantId) {
        const [relation, created] = await db?.UserRelation.findOrCreate({
          where: { userId: user?.id, merchantId: merchantId },
          defaults: { userId: user?.id, merchantId: merchantId }
        });
        console.log("relation, created ::::::::", relation?.dataValues, created);
      }

      return {
        success: true,
        message: getTranslation(lang, "auth.login_success"),
        token,
        data: user.toSafeObject(), // Ensure sensitive fields like `password` are excluded
      };
    }

    // If user doesn't exist, create a new user
    user = await db?.User.create({
      referralCode: referralCode,
      mobileNumber: phoneNumber,
      roleId: 3, // Assign the role of "Merchant"
      name: name
    });

    // create relation for redeemption of wallet amount
    if (merchantId) {
      const [relation, created] = await db?.UserRelation.findOrCreate({
        where: { userId: user?.id, merchantId: merchantId },
        defaults: { userId: user?.id, merchantId: merchantId }
      });
      console.log("relation, created ::::::::", relation?.dataValues, created);
    }

    // Generate a token for the newly registered user
    const token = await generateToken({ id: user.id, phoneNumber: user.mobileNumber, name: user.name, email: user?.email, roleId: user?.roleId });

    // Save the token in the database
    await db?.Token.create({
      token,
      userId: user?.id,
      adminId: null
    });

    if (!user) {
      return { success: false, message: getTranslation(lang, "user.not_found") };
    }


    return {
      success: true,
      message: getTranslation(lang, "auth.register_success"),
      token,
      data: user.toSafeObject(),
    };
  } catch (error) {
    console.error("Error during user registration or login:", error);
    return { success: false, message: getTranslation(lang, "validation.something_wrong") };
  }
};


// Using ::::::::::::::::  Login Service email password based 
const loginService = async (lang:string='en', email: string, password: string, isAdmin:any= false): Promise<{ token: string; user: AdminAttributes }> => {
  const user = isAdmin ? await db?.Admin.findOne({ where: { email } }) : await db?.User.findOne({ where: { email } });
  // const user:any = await db?.Admin.findOne({ where: { email } });
  if (!user || !(await user.login(password))) {
    throw new AppError(getTranslation(lang, "auth.invalid_credentials"), 400);
  }
  if (!user?.isActive) {
    throw new AppError(getTranslation(lang, "auth.unauthorized_access"), 400);
  }

  const token = await generateToken(user);
  if (!token) {
    throw new AppError(getTranslation(lang, "validation.something_wrong"), 400);
  }
  if(user?.roleId === 1) {
    await db?.Token.create({
      token,
      adminId: user?.id,
    });
  } else {
    await db?.Token.create({
      token,
      userId: user?.id,
    })
  }

  return { token, user: user.toSafeObject() };
};

// Login Service email password based 
// const loginMerchantService = async (email: string, password: string): Promise<{ token: string; user: AdminAttributes }> => {
//   const user:any = await db?.User.findOne({ where: { email } });
//   console.log("user ::::::::::::",email, user?.id, user)
//   if (!user || !(await user.login(password))) {
//     throw new AppError("Invalid email or password", 400);
//   }
//   if (!user?.isActive) {
//     throw new AppError("You are not allowed to login", 400);
//   }

//   const token = await generateToken(user);
//   if (!token) {
//     throw new AppError("Something went wrong", 400);
//   }

//   await db?.Token.create({
//     token,
//     userId: user.id,
//   });

//   return { token, user: user.toSafeObject() };
// };

// Login Service for graphql
export const loginServices = async (lang:string='en', email: string, password: string): Promise<{ token: string; user: AdminAttributes }> => {
  const user:any = await db?.Admin.findOne({ where: { email } });
  if (!user || !(await user.login(password))) {
    throw new AppError(getTranslation(lang, "auth.invalid_credentials"), 400);
  }
  if (!user?.isActive) {
    throw new AppError(getTranslation(lang, "auth.unauthorized_access"), 400);
  }

  const token = await generateToken(user?.dataValues);
  if (!token) {
    throw new AppError(getTranslation(lang, "validation.something_wrong"), 400);
  }

  const roles = ['2','3']
  if(roles.includes(user?.roleId)) {
    await db?.Token.create({
      token,
      userId: user.id,
    });
  } else {
    await db?.Token.create({
      token,
      adminId: user.id,
    });
  }

  return { token, user: user.toSafeObject() };
};

// Logout User Service
const logoutUserService = async (lang:string='en', user: any, token: string): Promise<{ success: boolean; message: string }> => {
  if (!token) throw new AppError(getTranslation(lang, "validation.tokenRequired"), 400);
  const userId:any = {};
  if(user.roleId === 1)  {
    userId.adminId = user?.id
  } else {
    userId.userId = user?.id
  }

  const result = await db?.Token.destroy({
    where: { ...userId, token },
  });

  if (!result) throw new AppError(getTranslation(lang, "validation.tokenValidated"), 400);

  return { success: true, message: getTranslation(lang, "auth.logout_success") };
};

// Logout All Devices Service
const logoutAllDevicesService = async (userId: string): Promise<{ success: boolean; message: string }> => {
  if (!userId) throw new AppError("User ID is required for logout from all devices", 400);

  const result = await db?.Token.destroy({
    where: { adminId: userId },
  });

  if (!result) throw new AppError("No active sessions found for this user", 404);

  return { success: true, message: "Logged out from all devices successfully" };
};

// Change Password Service
const changePasswordService = async (
  lang:string='en',
  userId: string,
  oldPassword: string,
  newPassword: string
): Promise<AdminAttributes> => {
  const user: any = await userService?.getUserAdminByIdService(userId); //db?.Admin.findByPk(userId);
  if (!user) throw new AppError(getTranslation(lang, "user.not_found"), 400);

  const isMatch = await user.login(oldPassword);
  if (!isMatch) throw new AppError(getTranslation(lang, "auth.incorrect_password"), 400);

  user.password = newPassword;
  user.isPasswordChanged = true;
  await user.save();
  return user.toSafeObject();
};

// Reset Password Update Service
const resetPasswordUpdateService = async (lang:string='en', userData: any, password: string): Promise<AdminAttributes> => {
  const user = await  userService?.getUserAdminByIdService(userData?.id) //db?.Admin.findByPk(userId);
  if (!user) throw new AppError(getTranslation(lang, "user.not_found"), 404);

  user.password = password;
  await user.save();
  return user.toSafeObject();
};

// Reset Password Service send email
const resetPasswordService = async (lang:string='en',email: string): Promise<{ message: string; resetUrl: string }> => {
  const user = await userService?.getUserAdminService(email) //db?.Admin.findOne({ where: { email } });
  if (!user) throw new AppError(getTranslation(lang, "user.not_found"), 400);

  const resetToken = await generateToken(user);
  const expiresAt = new Date(Date.now() + 3600 * 1000); // token valid for 1 hour

  const to = user?.email;
  let webPageURL:any;
  if(user?.roleId === 1) {
    webPageURL = process.env.adminUrl
  } else if(user?.roleId === 2) {
     webPageURL = process.env.merchantUrl
   } else {
    webPageURL = process.env.webURL
   }

  const resetPasswordUrl:any = `${webPageURL}/reset-password?token=${resetToken}`; // Replace resetToken with the actual token used for password reset
  const subject = "Reset Your SNBLA Account Password";
  const text = `Welcome to SNBLA! Please use the following link to reset your account password: ${resetPasswordUrl}. This link is valid for 5 minutes. If you did not request this, please ignore this email.`;
  
  const html = `
    <p>Welcome to SNBLA!</p>
    <p>Please use the following link to reset your account password:</p>
    <p><a href="${resetPasswordUrl}" target="_blank">${resetPasswordUrl}</a></p>
    <p>This link is valid for <b>5 minutes</b>. If you did not request this, please ignore this email.</p>
  `;

  const response = await emailService.sendEmail(to, subject, text, html);
  console.log("Email response :::::::::::",response);  
  let userData:any = {}
  if(user?.roleId === 1) {
    userData.adminId = user?.id
  } else userData.userId = user?.id

  await db.PasswordResetToken.create({
    token: resetToken,
    expiresAt,
    ...userData,
  });


  return { message: getTranslation(lang, "auth.reset_email_sent"), resetUrl: resetPasswordUrl };
};

// update user profile 
const updateProfileService = async (
  lang:string='en',
  userId: any, 
  updates: any, 
  profilePhoto?: any
) => {
  const { name, gender, userName, firstName, lastName, isAdmin, dateOfBirth, address, password, email, country,city, zipCode, state, isActive, roleId } = updates;

  // Upload image to s3 and get path
  const imagePath:any = profilePhoto?.originalname ? await uploadToS3(profilePhoto) : {};

  // Find the user by their primary key
  const user = await userService?.getUserAdminByIdService(userId) //db.User.findByPk(userId);
  if (!user) throw new Error(getTranslation(lang, "user.not_found"));

  // Update the user fields if they are provided in `updates`
  if (name) user.name = name;
  if (email) user.email = email;
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  // if (phoneNumber) user.mobileNumber = phoneNumber;
  if (address) user.address = address;
  if (zipCode) user.zipCode = zipCode;
  if (country) user.country = country;
  if (city) user.city = city;
  if (state) user.state = state;
  if (dateOfBirth) user.dateOfBirth = dateOfBirth;
  if (gender) user.gender = gender;
  if (userName) user.userName = userName;
  if(isAdmin) user.isActive = isActive

  // If a new password is provided, hash it before updating
  if (password) {
    user.password = await bcrypt.hash(password, 10);
  }

  // Handle profile photo upload if provided
  if (profilePhoto) {
    // Generate the path where the profile photo will be stored
    const photoPath = profilePhoto?.path; //`uploads/images/${profilePhoto.filename}`;
    user.profilePhoto = imagePath?.Key;

    // Optionally, handle uploading the file to a storage system (e.g., AWS S3, GCP)
    // await uploadFileToStorage(profilePhoto, photoPath); // Example function to handle file upload
  }

  if (roleId === 2 && profilePhoto) {
    const photoPath = imagePath?.Key; //`uploads/images/${profilePhoto.filename}`;
    // user.profilePhoto = photoPath;
    // Check if a Merchant entry already exists for the given userId
    let merchant: any = await db?.Merchant?.findOne({ where: { userId: user.id } });
    merchant.brandLogo = photoPath
    // Save the updated Merchant details
    await merchant.save();
  }

  // Save the updated user record to the database
  await user.save();

  // Optionally, return a safe object without sensitive data
  return {
    success: true,
    message:  getTranslation(lang, "user.updated"),
    data: user.toSafeObject(), // Assumes `toSafeObject` removes sensitive fields like password
  };
};


// Generate Random Password
const generateRandomPassword = (length = 12): string => {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#=";
  let password = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  return password;
};




// Export Services
export default {
  createUser,
  loginWithOtp,
  registerMerchant,
  loginService,
  logoutUserService,
  changePasswordService,
  resetPasswordService,
  generateRandomPassword,
  resetPasswordUpdateService,
  logoutAllDevicesService,
  updateProfileService,
  registerOrLoginUserMobile,
  registerOrLoginPluginUser,
 

  // loginMerchantService
};
