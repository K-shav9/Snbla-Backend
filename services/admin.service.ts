import { emailService } from "../utils/smtpHandler";
import { db } from "../config/database";
import { getTranslation } from "../utils/translationHelper";
import AppError from "../utils/errorHandler";
import { generateRandomKey, generateStrongPassword } from "../utils/helpers";
import { uploadToS3 } from "../utils/s3Upload";
import { dynamicQueryService } from "./common.service";
import { pipeline } from "stream";

const defaultPassword = generateStrongPassword(8) // "SNBLA@2025"; // Replace this with your actual default password
// send merchant add email 
const sendMerchantSignupMail = async (userBody: any) => {
  userBody.password = defaultPassword;
  const to = userBody?.businessEmail?.toLowerCase();
  const url = `${process.env.merchantUrl}/login`
  const subject = "Your SNBLA Account Default Account Details";
  const text = `Welcome to SNBLA! Your default account details is here. Please use it to log in to your account. You can change your password later after logging in. If you did not request this, please ignore this email.`;
  const html = `
              <p>Welcome to SNBLA!</p>
              <p>Your default account details is below.</p>
              <p>Email : <b>${to}</b></p>
              <p>Password: <b>${defaultPassword}</b></p>
              <p>Login URL : <b>${url}</b></p>
              <p>Please use it to log in to your account. You can change your password later after logging in.</p>
              <p>If you did not request this, please ignore this email.</p>
            `;

  const response = await emailService.sendEmail(to, subject, text, html);
  return response;
}

// Helper function for adding merchant request
const addRequestMerchant = async (lang: string, payload: any) => {
  const existingMerchant = await db?.User.findOne({ where: { email: payload.businessEmail } });
  if (existingMerchant) {
    throw new AppError(getTranslation(lang, "user.email_taken"), 400);
  }

  const merchant = await db?.MerchantRequest.create(payload);

  // if (!merchant) {
  //   return { success: false, message: getTranslation(lang, "general.success") };
  // }

  let userPayload = {
    ...payload,
    email: payload?.businessEmail,
    isActive: false,
    roleId: 2,
    activate: false
  }

  //  ***** send email if admin is creating merchants ********** //
  if (payload?.isAdmin) {
    userPayload.isActive = payload?.isActive;
    userPayload.roleId = 2;
    userPayload.password = defaultPassword;
    sendMerchantSignupMail(userPayload)
  }

  // *** Check existing user with email ***** //
  const existingUser = await db?.User.findOne({ where: { email: userPayload.email } });

  if (existingUser) {
    throw new AppError(getTranslation(lang, "user.email_taken"), 400);
  }

  const user: any = await db?.User.create(userPayload);

  if (user) {
    return { success: true, ...merchant?.dataValues };
  }
};

// Helper function for updating merchant to become active merchant
const updateRequestMerchant = async (lang: string, id: number, userBody: any, files: any = {}) => {
  try {
    let user: any = await db?.User.findByPk(id);
    if (!user) {
      return { success: false, message: getTranslation(lang, "user.not_found") };
    }

    console.log("files ::::::::", files)
    const uploadedFiles: any = {};
    for (const field of ['logo', 'bankCertificate', 'crCertificate', 'delegationLetter', 'vatCertificate']) {
      console.log("files[field]?.[0] :::::::::", files?.[field]?.[0])
      uploadedFiles[field] = files?.[field]?.[0]?.originalname ? await uploadToS3(files[field][0]) : null;
    }

    user.roleId = 2;
    // user.password = defaultPassword;
    user.firstName = userBody?.firstName ?? user.firstName;
    user.name = userBody?.fullName ?? user.name;
    user.isActive = userBody?.isActive === 'true' ? true : false;
    user.dateOfBirth = userBody?.dateOfBirth ?? user.dateOfBirth;
    user.lastName = userBody?.lastName ?? user.lastName;
    user.email = userBody?.businessEmail ?? user.email;
    user.mobileNumber = userBody?.mobileNumber ?? user.mobileNumber;
    user.profilePhoto = uploadedFiles.logo ? uploadedFiles.logo.Key : user.profilePhoto;
    user.address = userBody?.address ?? user.address;
    user.zipCode = userBody?.zipCode ?? user.zipCode;
    user.state = userBody?.state ?? user.state;
    user.country = userBody?.country ?? user.country;

    await user.save();

    let merchant: any = await db?.Merchant?.findOne({ where: { userId: user.id } });
    console.log("uploadedFiles :::::::::", uploadedFiles);

    const merchantPayload: any = {
      userId: user.id,
      name: userBody?.fullName ?? merchant?.name,
      description: userBody?.description ?? merchant?.description,
      website: userBody?.webUrl ?? merchant?.website,
      businessName: userBody?.businessName ?? merchant?.businessName,
      whichBestDescribesYou: userBody?.whichBestDescribesYou ?? merchant?.whichBestDescribesYou,
      brandLogo: uploadedFiles.logo?.Key ?? merchant?.brandLogo,
      commercialRegistrationNumber: userBody?.commercialRegistrationNumber ?? merchant?.commercialRegistrationNumber,
      productInfo: userBody?.productInfo ?? merchant?.productInfo,
      secretKey: userBody?.secretKey ?? merchant?.secretKey,
      merchantKey: userBody?.merchantKey ?? merchant?.merchantKey,
      ibanNumber: userBody?.ibanNumber ?? merchant?.ibanNumber,
      unifiedNumber: userBody?.unifiedNumber ?? merchant?.unifiedNumber,
      vatNumber: userBody?.vatNumber ?? merchant?.vatNumber,
      category: userBody?.category ?? merchant?.category,
      businessAddress: userBody?.businessAddress ?? merchant?.businessAddress,
      bankCertificate: uploadedFiles.bankCertificate?.Key ?? merchant?.bankCertificate,
      crCertificate: uploadedFiles.crCertificate?.Key ?? merchant?.crCertificate,
      delegationLetter: uploadedFiles.delegationLetter?.Key ?? merchant?.delegationLetter,
      vatCertificate: uploadedFiles.vatCertificate?.Key ?? merchant?.vatCertificate
    };

    // const existingMerchant = userBody.businessEmail && await db?.User.findOne({ where: { email: userBody.businessEmail } });
    // console.log("existingMerchant ::::::::::", existingMerchant)
    // if (existingMerchant) {
    //   throw new AppError(getTranslation(lang, "merchant.emailCantUpdate"), 400);
    // }

    if (merchant) {
      await merchant.update(merchantPayload);
    } else {
      merchant = await db?.Merchant?.create(merchantPayload);
      if (user.roleId === 2) {
        const response = user.email && await sendMerchantSignupMail({ ...userBody, email: user.email });
        console.log("Email response :::::::::::", response);
      }
    }

    const combinedData = {
      ...(user ? user.toSafeObject() : {}),
      ...(merchant ? merchant.toJSON() : {}),
    };

    return { success: true, data: combinedData, message: getTranslation(lang, "general.success") };
  } catch (error) {
    console.error("Error updating/creating merchant:", error);
    return { success: false, message: getTranslation(lang, "general.failed") };
  }
};


// Helper function for creating a user and merchant simultaneously
const createUserAndMerchant = async (lang: string, userBody: any, files: any = {}) => {
  try {
    let user: any = await db?.User?.findOne({ where: { email: userBody?.businessEmail } });
    if (user) {
      return { success: false, message: getTranslation(lang, "merchant.merchant_exists") };
    }

    const uploadedFiles: any = {};
    for (const field of ['logo', 'bankCertificate', 'crCertificate', 'delegationLetter', 'vatCertificate']) {
      uploadedFiles[field] = files[field]?.[0]?.originalname ? await uploadToS3(files[field][0]) : null;
    }

    user = await db?.User?.create({
      roleId: 2,
      password: defaultPassword,
      firstName: userBody?.firstName,
      name: userBody?.fullName,
      isActive: userBody?.isActive === 'true' ? true : false,
      dateOfBirth: userBody?.dateOfBirth,
      lastName: userBody?.lastName,
      email: userBody?.businessEmail,
      mobileNumber: userBody?.mobileNumber,
      profilePhoto: uploadedFiles.logo ? uploadedFiles.logo.Key : undefined,
      address: userBody?.address,
    });

    const merchantPayload: any = {
      userId: user.id,
      description: userBody?.description,
      website: userBody?.webUrl,
      businessName: userBody?.businessName,
      brandLogo: uploadedFiles.logo?.Key,
      commercialRegistrationNumber: userBody?.commercialRegistrationNumber,
      productInfo: userBody?.productInfo,
      secretKey: userBody?.secretKey,
      merchantKey: userBody?.merchantKey,
      ibanNumber: userBody?.ibanNumber,
      unifiedNumber: userBody?.unifiedNumber,
      vatNumber: userBody?.vatNumber,
      category: userBody?.category,
      businessAddress: userBody?.businessAddress,
      bankCertificate: uploadedFiles.bankCertificate?.Key,
      crCertificate: uploadedFiles.crCertificate?.Key,
      delegationLetter: uploadedFiles.delegationLetter?.Key,
      vatCertificate: uploadedFiles.vatCertificate?.Key,
    };

    const merchant = await db?.Merchant?.create(merchantPayload);

    await sendMerchantSignupMail({ ...userBody, email: user.email });

    const combinedData = {
      ...(user ? user.toSafeObject() : {}),
      ...(merchant ? merchant.toJSON() : {}),
    };

    return { success: true, data: combinedData, message: getTranslation(lang, "merchant.created") };
  } catch (error) {
    console.error("Error creating user and merchant:", error);
    return { success: false, message: getTranslation(lang, "general.failure") };
  }
};

const updateMerchantKeys = async (lang: string, id: number, userBody: any): Promise<{
  success: boolean;
  data?: object;
  message: string;
}> => {
  try {
    // Check if the user exists
    const user = await db?.User.findByPk(id);

    if (!user) {
      return { success: false, message: getTranslation(lang, 'general.failure') };
    }

    console.log('User found: ', user);

    // Check if a Merchant entry exists for the given userId
    const merchant:any = await db?.Merchant?.findOne({ where: { userId: user.id } });

    if (!merchant) {
      return { success: false, message: getTranslation(lang, 'merchant.not_found') };
    }

    // Generate merchantKey and accessKey
    const merchantKey = generateRandomKey(24); // Generate merchantKey
    const accessKey = generateRandomKey(32); // Generate accessKey

    // Update the Merchant with the new keys
    merchant.merchantKey = merchantKey;
    merchant.secretKey = accessKey;

    // Save the updated Merchant details
    await merchant.save();

    console.log('Merchant keys updated successfully in Merchant table.');

    // Combine updated merchant data for the response
    const combinedData = {
      ...merchant.toJSON(),
    };

    return {
      success: true,
      data: combinedData,
      message: getTranslation(lang, 'general.success'),
    };
  } catch (error) {
    console.error('Error updating merchant keys:', error);
    return { success: false, message: getTranslation(lang, 'merchant.key_generation_error') };
  }
};


const validateMerchantKeys = async (
  lang: string,
  key: any
): Promise<{
  success: boolean;
  data?: object;
  message: string;
}> => {
  try {
    const { merchantKey, secretKey } = key;
    // Ensure key is provided
    if (!key) {
      return { success: false, message: getTranslation(lang, 'validation.required') };
    }

    // Check key format
    const expectedMerchantKeyLength = 24;
    const expectedAccessKeyLength = 32;
    const alphanumericRegex = /^[A-Z0-9]+$/;

    if (merchantKey?.length !== expectedMerchantKeyLength || secretKey?.length !== expectedAccessKeyLength) {
      return {
        success: false,
        message: getTranslation(lang, 'validation.invalid_length', { expectedAccessKeyLength, expectedMerchantKeyLength }),
      };
    }

    // if (!alphanumericRegex.test(merchantKey) || !alphanumericRegex.test(secretKey)) {
    //   return {
    //     success: false,
    //     message: getTranslation(lang, 'key.invalid_format'),
    //   };
    // }

    // Check if the key exists in the database
    const keyRecord:any = await db?.Merchant?.findOne({ where: { merchantKey: merchantKey, secretKey: secretKey } });

    console.log("keyRecord :::::", keyRecord)

    if (!keyRecord) {
      return { success: false, message: getTranslation(lang, 'validation.invalid_or_not_found') };
    }

    // Check if validated from DB
    if (keyRecord) {
      return {
        success: true,
        message: getTranslation(lang, 'general.validated_success'),
        data: keyRecord
      };
    }

    // Key is valid and not claimed
    const combinedData = {
      ...keyRecord.toJSON(),
    };

    return {
      success: true,
      data: combinedData,
      message: getTranslation(lang, 'general.validated_success'),
    };
  } catch (error) {
    console.error('Error validating key:', error);
    return { success: false, message: getTranslation(lang, 'validation.something_wrong') };
  }
};

// *********** manage merchant payments ************ //
export const manageMerchantPaymentDataService = async (lang: string, transactionBody: any) => {
  try {
    const { merchantId, requestedAmount, remark, status } = transactionBody;

    if (!merchantId) {
      return {
        success: false,
        message: getTranslation(lang, "merchant.transactionRequired"),
      };
    }

    // Create a new transaction
    const newTransaction = await db?.MerchantTransaction.create({
      merchantId,
      requestedAmount,
      remark,
      status,
    });

    return {
      success: true,
      message: getTranslation(lang, "merchant.transactionCreated"),
      data: newTransaction,
    };
  } catch (error: any) {
    console.error("Error managing merchant transaction:", error);
    return {
      success: false,
      message: getTranslation(lang, "merchant.transactionFailed"),
      error: error.message,
    };
  }
};
// *********** manage merchant admin payments ************ //
export const manageMerchantAdminPaymentDataService = async (lang: string, transactionBody: any) => {
  try {
    const { requestedAmount, remark, status, paymentId } = transactionBody;


    if (!paymentId) {
      return {
        success: false,
        message: getTranslation(lang, "merchant.transactionRequired"),
      };
    }

    const merchantPayload: any = {
      remark,
      status,
      requestedAmount
    }

    // Check if a transaction exists for this merchant with the same details
    const existingTransaction = await db?.MerchantTransaction.findByPk(paymentId);

    if (existingTransaction) {
      // Update the existing transaction
      await existingTransaction.update(merchantPayload);
      return {
        success: true,
        message: getTranslation(lang, "merchant.transactionUpdated"),
        data: existingTransaction,
      };
    }
  } catch (error: any) {
    console.error("Error managing merchant transaction:", error);
    return {
      success: false,
      message: getTranslation(lang, "merchant.transactionFailed"),
      error: error.message,
    };
  }
};

// **** get the merchant transaction data ******** //
export const getMerchantTransactionsService = async (lang: string, filters: any) => {
  try {
    const { merchantId, status, startDate, endDate, minAmount, maxAmount, roleId ,page=1,limit=10} = filters;
    console.log("WEQWEWQe::::",filters)

    // Build the query object dynamically
      const where: any = {};

    if (roleId === 2 && merchantId) {
      where.merchantId = merchantId; // Filter only for roleId 2
    }
    if (status) where.status = status;
    if (minAmount || maxAmount) {
      where.requestedAmount = {};
      if (minAmount) where.requestedAmount["$gte"] = minAmount;
      if (maxAmount) where.requestedAmount["$lte"] = maxAmount;
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt["$gte"] = new Date(startDate);
      if (endDate) where.createdAt["$lte"] = new Date(endDate);
    }

    // Fetch transactions based on query
    // const transactions = await db?.MerchantTransaction.findAll({
    //   where: query,
    //   order: [["createdAt", "DESC"]],
    //    include: [
    //     {
    //       model: db.Merchant,
    //       as: "merchant", 
    //       attributes: ["id", "businessName"], // Fetch merchant's name
    //     },
    //   ],
    // });



    let totalWalletAmount = 0;
    // If roleId === 2, fetch total amount from Wallet table for this merchantId
    if (roleId === 2 && merchantId) {
      const walletData: any = await db?.Wallet.findOne({
        where: { merchantId },
        attributes: [[db.Sequelize.fn("SUM", db.Sequelize.col("investedAmount")), "totalAmount"]],
        raw: true,
      });

      totalWalletAmount = walletData?.totalAmount || 0;
    }

        const pipeline:any={
      where,
        include: [
        {
          model: db.Merchant,
          as: "merchant", 
          attributes: ["id", "businessName"], // Fetch merchant's name
        },
      ],
      page,
      limit
    }
    const transactions=await dynamicQueryService(db.MerchantTransaction,pipeline)

    return {
      success: true,
      message: getTranslation(lang, "merchant.transactionsFetched"),
      data: transactions.data,
      pagination:transactions.pagination,
      totalWalletAmount: roleId === 2 ? totalWalletAmount : undefined, // Include only for roleId 2
    };
  } catch (error: any) {
    console.error("Error fetching merchant transactions:", error);
    return {
      success: false,
      message: getTranslation(lang, "merchant.transactionsFetchFailed"),
      error: error.message,
    };
  }
};


export default {
  addRequestMerchant,
  updateRequestMerchant,
  updateMerchantKeys,
  validateMerchantKeys,
  createUserAndMerchant
}