import { getTranslation } from '../utils/translationHelper';
import { db } from '../config/database';
import { convertDurationToDays, dynamicQueryService } from "./common.service";
import { getSignedUrl, uploadToS3 } from '../utils/s3Upload';
import { initiateUserWalletService } from './wallet.service';

/**
 * Service to update an existing plan with new data.
 * 
 * This service allows updating the details of an existing plan by receiving updated plan data, including fields like pageTitle, offerEarning, category, and related files. 
 * If any files are provided, they are uploaded to S3 and the URLs are updated accordingly.
 * The function ensures that only the fields provided in the request are updated.
 * 
 * @param {string} lang - The language used for the response message (for translation purposes).
 * @param {number} planId - The ID of the plan to be updated in the database.
 * @param {Object} planData - The data for updating the plan.
 * @param {Object} planData.body - Contains the fields to update the plan with.
 * @param {string} planData.body.pageTitle - The new title of the page associated with the plan.
 * @param {number} planData.body.offerEarning - The amount of earnings from the offer.
 * @param {string} planData.body.category - The category under which the plan falls.
 * @param {string} planData.body.groupBy - The field by which the plan should be grouped.
 * @param {Object} planData.files - The files associated with the plan, including images and videos.
 * @param {Object} planData.files.demoVideo - The demo video file for the plan (optional).
 * @param {Object} planData.files.promoPicture - The promotional image file for the plan (optional).
 * @param {Object} planData.files.thumbNail - The thumbnail image file for the plan (optional).
 * @param {string} planData.body.merchantId - The ID of the merchant associated with the plan.
 * 
 * @returns {Promise<Object>} The result of the update operation, containing a success flag, a message, and the updated plan data.
 * 
 * @throws {Error} Will throw an error if the plan with the provided `planId` does not exist.
 */
const updatePlanService = async (lang: string, planId: number, planData: any) => {
  const {
    pageTitle,
    offerEarning,
    category,
    groupBy,
    merchantId,
  } = planData || {};

  console.log("Incoming request data:", planId, planData);

  const videoPath = planData?.demoVideo?.[0]?.originalname && await uploadToS3(planData?.demoVideo?.[0]);
  const imagePath = planData?.promoPicture?.[0]?.originalname && await uploadToS3(planData?.promoPicture?.[0]);
  const thumbNail = planData?.thumbNail?.[0]?.originalname && await uploadToS3(planData?.thumbNail?.[0]);

  const demoVideoUrl = videoPath?.Key && videoPath?.Key;
  const promoImgUrl = imagePath?.Key && imagePath?.Key;
  const thumbNailUrl = thumbNail?.Key && thumbNail?.Key;

  const plan: any = await db?.Plan?.findByPk(Number(planId));
  if (!plan) {
    console.log("Plan not found with ID:", planId);
    throw new Error("Plan not found");
  }

  console.log("Current Plan Data: ", plan);

  if (pageTitle) {
    console.log("Updating pageTitle:", pageTitle);
    plan.pageTitle = pageTitle;
  }

  if (offerEarning) {
    console.log("Updating offerEarning:", offerEarning);
    plan.offerEarning = Number(offerEarning);
  }

  if (promoImgUrl) {
    console.log("Updating promoPicture:", promoImgUrl);
    plan.promoPicture = promoImgUrl;
  }

  if (thumbNailUrl) {
    console.log("Updating thumbNailImage:", thumbNailUrl);
    plan.thumbNailImage = thumbNailUrl;
  }

  if (demoVideoUrl) {
    console.log("Updating demoVideo:", demoVideoUrl);
    plan.demoVideo = demoVideoUrl;
  }

  if (category) {
    console.log("Updating category:", category);
    plan.category = category;
  }

  if (groupBy) {
    console.log("Updating groupBy:", groupBy);
    plan.groupBy = groupBy;
  }

  if (merchantId) {
    console.log("Updating merchantId:", merchantId);
    plan.merchantId = merchantId;
  }

  // Explicitly specify the fields to update
  const updatedPlan = await plan.save({
    fields: ['pageTitle', 'offerEarning', 'promoPicture', 'thumbNailImage', 'demoVideo', 'category', 'groupBy', 'merchantId']
  });

  console.log("Updated Plan After Save:", updatedPlan);

  return {
    success: true,
    message: getTranslation(lang, "offer.offerUpdated"),
    data: updatedPlan,
  };
};

// Add or Update the selected user on which he will start wallet savings
const updateUserPlanService = async (lang: any, updates: any, userBody: any = {}) => {
  const {
    plan,
    startDate,
    endDate,
    isActive,
    userId,
    goalId,
    merchantId,
    groupBy,
    isRecurring,
    isRecurringStatus,
    paymentStartDate,
    nextPaymentOnDate,
    frequency,
    isMobileRequest
  } = updates;

  if (!userId || !merchantId || !plan) {
    throw new Error("Invalid input: userId, merchantId, and plan are required");
  }

  try {
    let planSearch:any = {
      userId: userId,
      merchantId: merchantId
    };
    if(goalId) planSearch.goalId = goalId;
    // Check if a UserPlan already exists for the given userId and merchantId
    let userPlan: any = await db?.UserPlan?.findOne({
      where: planSearch,
    });
    
    if (userPlan) {
      console.log("User Plan Exists...");
      
      // Update the existing UserPlan
      if (plan) {
        // Update the plan object with the new data
        userPlan.plan = {
          goalName: plan?.goalName,
          totalAmount: plan.totalAmount || userPlan.plan.totalAmount,
          offerPercentage: plan.offerPercentage || userPlan.plan.offerPercentage,
          isRecurring: plan.isRecurring !== undefined ? plan.isRecurring : userPlan.plan.isRecurring,
          recurringOff: plan.recurringOff !== undefined ? plan.recurringOff : userPlan.plan.recurringOff,
          category: plan.category || userPlan.plan.category
        };
      }
      
      // Update other fields
      if (typeof isActive !== "undefined") userPlan.isActive = isActive;
      if (typeof isRecurring !== "undefined") userPlan.isRecurring = isRecurring;
      if (typeof isRecurringStatus !== "undefined") userPlan.isRecurringStatus = isRecurringStatus;
      if (paymentStartDate) userPlan.paymentStartDate = paymentStartDate;
      if (nextPaymentOnDate) userPlan.nextPaymentOnDate = nextPaymentOnDate;
      if (frequency) userPlan.frequency = frequency;
      if (goalId) userPlan.goalId = goalId;
      
      // Update the start and end date if provided
      if (startDate) userPlan.startDate = new Date(startDate);
      if (endDate) userPlan.endDate = new Date(endDate);
      
      console.log("userPlan ::::::e:::::", userPlan)
      // Save the updated user plan to the database
      userPlan = await userPlan.save();
    } else {
      console.log("New Plan...");
      console.log("userPlan ::::::n:::::", plan)
      // Create a new UserPlan with the given data
      userPlan = await db?.UserPlan?.create({
        userId,
        merchantId,
        goalId,
        plan: {
          totalAmount: plan.totalAmount,
          offerPercentage: plan.offerPercentage,
          isRecurring: plan.isRecurring,
          recurringOff: plan.recurringOff,
          category: plan.category,
          goalName: plan?.goalName,
        },
        isActive: typeof isActive !== "undefined" ? isActive : true,
        isRecurring: typeof isRecurring !== "undefined" ? isRecurring : true,
        isRecurringStatus: typeof isRecurringStatus !== "undefined" ? isRecurringStatus : true,
        // paymentStartDate: paymentStartDate || null,
        // nextPaymentOnDate: nextPaymentOnDate || null,
        frequency: frequency || "Monthly",
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null
      });
    }

    const walletPayload = {
      userId: userId,
      merchantId: merchantId,
      balance: 0,
      method: "credit",
      goalId: goalId,
      goalName: plan?.goalName,
      targetAmount: plan.totalAmount,
      isRecurring: plan.isRecurring,
      offerPercentage: plan?.offerPercentage
      // orderId: "ORD-789"
    }
    // if it is mobile request create wallet as well
    const initWallet:any = isMobileRequest ? await initiateUserWalletService(lang, walletPayload) : {success: true, massage: "User goal updated without wallet!"}
    
    if(!initWallet?.success) {
      return {
        data: initWallet?.data,
        message: initWallet?.message,
        success: false
      };
    }
    console.log("userPlan ::::init wallet:::::", initWallet, "Plan ::::::::", userPlan?.dataValues)

    return {
      data: {
        ...userPlan?.dataValues,
        wallet: initWallet?.data
      },
      message: getTranslation(lang, "general.success"),
      success: true
    };
  } catch(err) {
    console.log("Error on userplan update ::::", err)
    throw new Error(getTranslation(lang, "general.failure"));
    // return {
    //   data: {},
    //   message: getTranslation(lang, "general.failure"),
    //   success: false
    // };
  }
};

// Delete Plan Service
const deletePlanService = async (planId: number) => {
  // Find the plan by its primary key
  const plan = await db?.Plan?.findByPk(planId);
  if (!plan) throw new Error("Plan not found");

  // Delete the plan record
  await plan.destroy();

  return { message: "Plan deleted successfully" };
};

const getPlansService = async (query: any) => {
  const { page = 1, limit = 10, sort, order, merchantId } = query;

  const where: any = {};
  if (merchantId) where.merchantId = merchantId; // Filter by merchantId if provided

  const pipeline = {
    where,
    include: [
      {
        model: db?.Merchant,
        as: "merchant", // Alias for the association
        attributes: ["id", "businessName", "website", "description"], // Include only relevant fields from the Merchant table
      },
    ],
    attributes: [
      "id",
      "pageTitle",
      "demoVideo",
      "everyTimeDeposit",
      "everyDepositEarn",
      "promoPicture",
      "thumbNailImage",
      "offerEarning",
      // "offOnRecurring",
    ], // Updated attributes based on the new Plan model
    page: parseInt(page),
    limit: parseInt(limit),
    sort, // Default sort by creation date
    order, // Default order descending
  };

  try {
    const plans:any = await dynamicQueryService(db.Plan, pipeline);

    if (!plans || plans?.length === 0) {
      return { success: false, message: "No plans found" };
    }

    return plans;
  } catch (error: any) {
    console.error("Error fetching plans:", error);
    return { success: false, message: "Failed to fetch plans" };
  }
};

const getPlanByMerchantIdService = async (merchantId: number) => {
  if (!merchantId) return {}; // Handle invalid merchantId

  // Fetch the plan with its associated merchant details
  let plan:any = await db?.Plan?.findOne({
    where: { merchantId },
    attributes: [
      "id","pageTitle", "demoVideo", "everyTimeDeposit", 
      "everyDepositEarn", "promoPicture", "offerEarning", 
      "category", "groupBy", "thumbNailImage"
    ],
    include: [
      {
        model: db?.Merchant, 
        as: "merchant",
        attributes: ["id", "businessName", "website", "description", "brandLogo"],
      },
    ],
  });

  if (!plan) return {};

  // Fetch signed URLs for media fields
  const signedUrls = await Promise.all([
    plan.promoPicture ? getSignedUrl(plan.promoPicture) : null,
    plan.demoVideo ? getSignedUrl(plan.demoVideo) : null,
    plan.merchant?.brandLogo ? getSignedUrl(plan.merchant.brandLogo) : null,
    plan?.thumbNailImage ? getSignedUrl(plan.thumbNailImage) : null,
  ]);

  // Assign signed URLs back to the plan object
  plan.promoPicture = signedUrls[0];
  plan.demoVideo = signedUrls[1];
  plan.thumbNailImage = signedUrls[3];
  
  if (plan.merchant) {
    plan.merchant.brandLogo = signedUrls[2];
  }

  return plan;
};

// Get Plan by ID Service
const getPlanByIdService = async (planId: number) => {
  // Fetch the plan with its associated merchant details
  const plan = await db?.Plan?.findByPk(planId, {
    include: [
      {
        model: db?.Merchant,
        as: "merchant",
        attributes: ["id", "businessName", "description", "website"], // Include relevant fields
      },
    ],
  });

  if (!plan) throw new Error("Plan not found");

  return plan;
};

// Create Plan Service
const createPlanService = async (lang: string, planData: any) => {
  const {
    pageTitle,
    // everyTimeDeposit,
    // everyDepositEarn,
    offerEarning,
    offOnRecurring,
    merchantId,
    category,
    groupBy
  } = planData?.body || {};
  
  // Upload image to s3 and get path
  const videoPath = planData?.files?.demoVideo?.[0]?.originalname && await uploadToS3(planData?.files?.demoVideo?.[0], );
  const imagePath = planData?.files?.promoPicture?.[0]?.originalname && await uploadToS3(planData?.files?.promoPicture?.[0]);
  const thumbNail = planData?.files?.thumbNail?.[0]?.originalname && await uploadToS3(planData?.files?.thumbNail?.[0]);

  const demoVideoUrl = videoPath ? videoPath?.Key : "" //`${process?.env?.BACKEND_URL}/${planData?.files?.demoVideo?.[0]?.path}`
  const promoImgUrl = imagePath ? imagePath?.Key : "" //`${process?.env?.BACKEND_URL}/${planData?.files?.promoPicture?.[0]?.path}`
  const thumbNailUrl = thumbNail ? thumbNail?.Key : "" //`${process?.env?.BACKEND_URL}/${planData?.files?.thumbNail?.[0]?.path}`

  // Log merchant data for debugging
  console.log("Merchant data :::::::", demoVideoUrl, promoImgUrl , merchantId, planData?.user);
  // let merchId = req.user?.roleId ===2 ? req.user?.id : merchantId
  // Ensure the required fields are present
  // if (!pageTitle || !everyTimeDeposit || !everyDepositEarn || !planData?.files?.promoPicture) {
  //   throw new Error(
  //     "Missing required plan fields: pageTitle, everyTimeDeposit, everyDepositEarn, and promoPicture are required."
  //   );
  // }

  // Ensure the merchant exists
  const merchant = await db?.Merchant?.findByPk(merchantId);
  if (!merchant) {
    throw new Error("Merchant not found");
  }

  // Check if a plan with the same pageTitle already exists for this merchant
  const existingPlan = await db?.Plan?.findOne({
    where: {
      merchantId,
    },
  });

  if (existingPlan) {
    throw new Error("A plan with the same page title already exists for this merchant.");
  }

  const offerPayload = {
    pageTitle,
    demoVideo: demoVideoUrl,
    // everyTimeDeposit: Number(everyTimeDeposit),
    // everyDepositEarn: Number(everyDepositEarn),
    promoPicture: promoImgUrl,
    thumbNailImage: thumbNailUrl,
    offerEarning: Number(offerEarning),
    offOnRecurring: Number(offOnRecurring),
    merchantId: Number(merchantId),
    category: category,
    groupBy: groupBy
  }
  console.log("offerPayload L:::::::::::::", offerPayload)
  // Create a new plan
  const plan = await db?.Plan?.create(offerPayload);

  return {
    success: true,
    message: getTranslation(lang, "offer.offerCreated"),
    data: plan,
  };
};

const getUserPlanService = async (lang: string, planData: any) => {
  const { userId, merchantId } = planData;
  let payload:any = {}

  if(userId) payload.userId = userId
  if(merchantId) payload.merchantId = merchantId

  // Check if a UserPlan already exists for the given userId and plan
  let userPlan: any = await db?.UserPlan?.findOne({
    where: payload,
  });

  return userPlan
}

export default {
  updatePlanService,
  deletePlanService,
  getPlansService,
  getPlanByIdService,
  getPlanByMerchantIdService,
  createPlanService,
  updateUserPlanService,
  getUserPlanService
};
