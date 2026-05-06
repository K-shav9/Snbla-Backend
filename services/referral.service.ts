import AppError from "../utils/errorHandler";
import { db } from "../config/database";
import { v4 as uuidv4 } from "uuid";
import { getTranslation } from "../utils/translationHelper";
import { getMasterSetting } from "./common.service";

export const processReferral = async ({ referralCode }) => {
  // Find the referral in the database
  const referral = await db.ReferralMaster.findOne({ where: { referralCode } });

  if (!referral) {
    throw new AppError("Invalid referral code", 401);
  }

  // Return the referrerId so the user can be created
  return referral.userId;
};


export const calculateReferralReward=async()=>{
  const referrByBonus = 50; // Static reward for the referrer
  const referrToBonus = 20; // Static reward for the referee

  return{
    referrByBonus,referrToBonus
  }
};

// referral transactions 
export const createReferralTransaction = async (lang: string, userBody: any) => {
  try {
    const { referral_owner_id, referral_claimed_by } = userBody;

    // Validate required fields
    if (!referral_owner_id || !referral_claimed_by) {
      return {
        success: false,
        message: getTranslation(lang, "general.ReferralTransactionMissingFields")
      };
    }


    // Create referral transaction
    const referralTransaction = await db?.ReferralTransaction?.create({
      referral_owner_id,
      referral_claimed_by,
    });

    return {
      success: true,
      message: getTranslation(lang, "general.ReferralTransactionSuccess"),
      data: { referralTransaction }
    };

  } catch (error: any) {
    console.error("Error creating referral transaction:", error);
    return {
      success: false,
      message: error.message || getTranslation(lang, "general.ReferralTransactionError"),
    };
  }
};

// referral credits 
export const createReferralCreditTransaction = async (lang: string, userBody: any) => {
  try {
    const {referrerBonus, welcomeBonus}:any = await getMasterSetting();

    console.log("referrerBonus, welcomeBonus ::::::::", referrerBonus, welcomeBonus)

    // Extract user details
    const { user_id, referralCode, referTrans } = userBody;
    if (!user_id || !referralCode) {
      return {
        success: false,
        message: getTranslation(lang, "general.ReferralCreditTransactionMissingFields"),
      };
    }

    // Generate unique transaction ID
    const transactionId = uuidv4(); // Transaction ID for referrer

    // Find referral owner (user who owns the referral code)
    const referralOwner = await db.User.findOne({ where: { referralCode } });
    console.log("referralOwner :::cred::", referralOwner?.id)

    if (!referralOwner) {
      return {
        success: false,
        message: getTranslation(lang, "general.ReferralCreditTransactionError"),
      };
    }

    // current user or new user
    const referralCreditTransactionReferral = await db.ReferralCredited.create({
      ref_transaction_id: referTrans?.id,
      user_id: user_id,
      amount: referrerBonus,
      type: '2',
      status: 'pending'
    });

    // owner of the code or referral user
    const referralCreditTransactionReferrer = await db.ReferralCredited.create({
      ref_transaction_id: referTrans?.id,
      user_id: referralOwner.id,
      amount: welcomeBonus,
      type: '1',
      status: 'pending'
    });

    return {
      success: true,
      message: getTranslation(lang, "general.ReferralCreditTransactionSuccess"),
      data: {
        referral: referralCreditTransactionReferral,
        referrer: referralCreditTransactionReferrer,
      },
    };
  } catch (error: any) {
    console.error("Error creating referral credit transaction:", error);
    return {
      success: false,
      message: error.message || getTranslation(lang, "general.ReferralCreditTransactionError"),
    };
  }
};

export const processReferralPayment = async ({ referrerId, refereeId }) => {
  const transactionIdReferrer = uuidv4(); // Transaction ID for referrer
  const transactionIdReferee = uuidv4(); // Transaction ID for referee
//   const transactionAmount = 100;

  // Calculate referral rewards
  const { referrByBonus, referrToBonus } = await calculateReferralReward();

  // Store referrer’s reward
  const referrerPayment = await db.Payment.create({
    transactionId: transactionIdReferrer,
    userId: referrerId, // Existing referrer user
    // amount: transactionAmount,
    reward: referrByBonus,
    paymentType:"referral"
    
  });

  // Store referee’s (new user) reward
  const refereePayment = await db.Payment.create({
    transactionId: transactionIdReferee,
    userId: refereeId, // Newly created user
    // amount: transactionAmount,
    reward: referrToBonus,
    paymentType:"referral"
  });

  console.log("referrerPayment",referrerPayment);
  console.log("refereePayment",refereePayment);
  return { referrerPayment, refereePayment };
};
