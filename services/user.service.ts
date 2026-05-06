const { db } = require("../config/database");
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from "uuid";
import { dynamicQueryGetMerchantService, dynamicQueryGetUserService, dynamicQueryService } from './common.service';
import { getSignedUrl } from '../utils/s3Upload';
import { getTranslation } from '../utils/translationHelper';


interface UserDetails {
  id: number;
  name: string;
  email: string;
  mobileNumber: string;
  profilePhoto?: string;
  createdAt: Date;
  waitingNumber: number;
}

interface WaitingListResponse {
  success: boolean;
  data?: { waitingList: UserDetails[]; currentUserWaitingNumber?: number };
  message?: string;
}

const updateProfileService = async (userId: any, updates: any, profilePhoto: any) => {
  const { name, firstName, lastName, mobileNumber, address, password } = updates;

  const user = await db.Admin.findByPk(userId);
  if (!user) throw new Error('User not found');

  if (name) user.name = name;
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (mobileNumber) user.mobileNumber = mobileNumber;
  if (address) user.address = address;

  if (password) {
    user.password = await bcrypt.hash(password, 10);
  }

  // if (profilePhoto) {
  //   const photoPath = `uploads/profile/${profilePhoto.filename}`;
  //   user.profilePhoto = photoPath;
  //   await getSignedUrl(photoPath);
  // }

  await user.save();

  return user.toSafeObject();
};

const deleteProfileService = async (userId: any) => {
  // Find the user by their primary key
  const user = await db.User.findByPk(userId);
  if (!user) throw new Error('User not found');

  // Optionally, handle the deletion of the profile photo if necessary
  // if (user.profilePhoto) {
  //   const photoPath = user.profilePhoto;
  //   await deleteFile(photoPath); // Assuming deleteFile is a helper function to remove files
  // }

  // Delete the user record
  await user.destroy();

  return { message: 'User deleted successfully' };
};

const getAdminUsersService = async (query: any) => {
  const { page = 1, limit = 10, sort, order, roleId, search = '', groupByType = '', userId } = query;

  const where: any = { roleId: roleId || 3 };

  // Handle dynamic sort logic like 'name-asc', 'name-desc', 'discount-high-low', etc.
  let sortField = 'createdAt';
  let sortOrder = 'DESC';
  if(userId) where.id = userId

  if (sort) {
    if (sort === 'discount-high-low') {
      sortField = 'discount'; // Replace with the correct field from the User model
      sortOrder = 'DESC';
    } else if (sort === 'discount-low-high') {
      sortField = 'discount';
      sortOrder = 'ASC';
    } else if (sort === 'name-asc' || sort === 'name-desc') {
      sortField = 'name'; // Sort by 'name' field
      sortOrder = sort === 'name-asc' ? 'ASC' : 'DESC';
    } else if (sort === 'merchant-name-asc' || sort === 'merchant-name-desc') {
      sortField = 'merchant.name'; // Sorting by 'merchant.name'
      sortOrder = sort === 'merchant-name-asc' ? 'ASC' : 'DESC';
    }
    // Add more cases for other sort logic if needed
  }

  const pipeline = {
    where,
    include: [
      {
        model: db?.Merchant,
        as: "merchant", // Alias for the association
        attributes: ["id", "businessName", "website", "description", "commercialRegistrationNumber", "brandLogo"],
        // where: { id: { [db.Sequelize.Op.not]: null } }, // Exclude users with null merchants
        include: [
          {
            model: db?.Plan,
            as: "plan", // Alias for the association
            attributes: ["id", "pageTitle", "everyTimeDeposit", "everyDepositEarn", "offerEarning"],
          },
        ],
      },
    ],
    attributes: { 
      exclude: ["password"],
      include: [
        [
          db.Sequelize.literal(`(
            SELECT COUNT(*) 
            FROM "users" AS ref 
            WHERE ref."referredBy" = "User"."id"
            )`),
            "totalRef"
          ],
          [
            db.Sequelize.literal(`(
              SELECT json_build_object(
                'platform', device."platform",
                'version', device."app_version",
                'app_version', device."app_version_name"
              )
              FROM "user_device_info" AS device 
              WHERE device."user_id" = "User"."id" 
              ORDER BY device."createdAt" DESC 
              LIMIT 1
            )`),
            "deviceInfo"
            ],
            [
              db.Sequelize.literal(`(
                SELECT COUNT(*) 
                FROM "wallets" AS wallet
                WHERE wallet."merchantId" = "merchant"."id" 
                AND wallet."status" = 'SETTLED'
              )`),
              "activeWalletCount"
            ]
      ]
    },
    page: parseInt(page),
    limit: parseInt(limit),
    sort: sortField,
    order: sortOrder,
    search,
    searchFields: [
      'email',
      'name',
      'firstName',
      'lastName',
      'mobileNumber',
    ],
  };
  return await dynamicQueryGetUserService(db?.User, pipeline);
};

const getUsersService = async (query: any) => {
  const { 
    page = 1, 
    limit = 10, 
    sort, 
    roleId, 
    userId,
    search = '', 
    groupByType = '', 
    category = '',
    order = 'DESC', 
    isWeb = false
  } = query;

  const where: any = {};
  if(isWeb) where.isActive = true
  if (roleId) where.roleId = roleId; 
  if(userId) where.id = userId
  let sortField = 'createdAt';
  let sortOrder = order;

  if (sort) {
    const sortOptions: Record<string, { field: string; order: 'ASC' | 'DESC' }> = {
      'discount-high-low': { field: 'discount', order: 'DESC' },
      'discount-low-high': { field: 'discount', order: 'ASC' },
      'name-asc': { field: 'name', order: 'ASC' },
      'name-desc': { field: 'name', order: 'DESC' },
      'merchant-name-asc': { field: 'merchant.businessName', order: 'ASC' },
      'merchant-name-desc': { field: 'merchant.businessName', order: 'DESC' },
    };

    if (sortOptions[sort]) {
      sortField = sortOptions[sort].field;
      sortOrder = sortOptions[sort].order;
    }
  }
  console.log("search payload ::::::::", sortOrder, sortField, search);
  // Base attributes, excluding password
  const attributes: any = {
    exclude: ["password"],
  };

  // Add computed attributes if isWeb is false
  if (!isWeb) {
    attributes.include = [
      [
        db.Sequelize.literal(`(
          SELECT COUNT(*) 
          FROM "users" AS ref 
          WHERE ref."referredBy" = "User"."id"
        )`),
        "totalRef",
      ],
      [
        db.Sequelize.literal(`(
          SELECT json_build_object(
            'platform', device."platform",
            'version', device."app_version"
          )
          FROM "user_device_info" AS device 
          WHERE device."user_id" = "User"."id" 
          ORDER BY device."createdAt" DESC 
          LIMIT 1
        )`),
        "deviceInfo",
      ],
      [
        db.Sequelize.literal(`(
          SELECT COUNT(*) 
          FROM "wallets" AS wallet
          WHERE wallet."merchantId" = "merchant"."id" 
          AND wallet."status" = 'SETTLED'
        )`),
        "activeWalletCount",
      ],
      [
        db.Sequelize.literal(`(
          SELECT COALESCE(SUM(wallet."investedAmount"), 0) 
          FROM "wallets" AS wallet
          WHERE wallet."merchantId" = "merchant"."id" 
          AND wallet."status" IN ('SETTLED', 'active', 'completed')
        )`),
        "escrowAmount",
      ],
      [
        db.Sequelize.literal(`
          (
            SELECT 
              COALESCE(SUM(wallet."balance"), 0) - 
              COALESCE(SUM(CASE WHEN txn."status" = 'Paid' THEN txn."requestedAmount" ELSE 0 END), 0)
            FROM "wallets" AS wallet
            LEFT JOIN "merchant_transactions" AS txn 
              ON wallet."merchantId" = txn."merchantId"
            WHERE wallet."merchantId" = "merchant"."id"
          )
        `),
        "pendingAmount",
      ],      
      [
        db.Sequelize.literal(`(
          SELECT MAX(package."offerPercentage") 
          FROM "packages" AS package
          WHERE package."merchantId" = "merchant"."id"
        )`),
        "highestOfferEarning",
      ],
    ];
  }


  const pipeline: any = {
    where,
    include: [
      {
        model: db?.Merchant,
        as: "merchant",
        required: false,
        attributes:  [
          "id", "description", "website", "brandLogo", "productInfo", "merchantKey", 
          "businessName", "commercialRegistrationNumber", "whichBestDescribesYou", 
          "ibanNumber", "unifiedNumber", "vatNumber", 
          "businessEmail", "businessAddress", "category", "bankCertificate", "crCertificate", 
          "delegationLetter", "vatCertificate", "userId"
        ],
        include: [
          {
            model: db?.Plan,
            as: "plan",
            required: isWeb,
            attributes: ["id", "pageTitle", "everyTimeDeposit", "everyDepositEarn", "offerEarning", "category", "groupBy", "promoPicture", "demoVideo", "thumbNailImage"],
            where: {
              ...(category ? { category } : {}),
              ...(groupByType ? { groupBy: groupByType } : {}),
              ...(isWeb ? {
                offerEarning: { [db?.Sequelize.Op.ne]: null },
              } : {}),
            },
          },
        ],
      },
    ],
    attributes,
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    order: sortOrder, 
    search,
    searchFields: ["email", "name", "firstName", "lastName", "mobileNumber"],
  };

  const users: any = await dynamicQueryGetUserService(db?.User, pipeline);

  return users;
};


const getMerchantService = async (query: any) => {
  const { 
    page = 1, 
    limit = 10, 
    sort, 
    roleId, 
    search = '', 
    groupByType = '', 
    category = '' 
  } = query;

  const where: any = {};
  if (roleId) where.roleId = roleId; // Ensure roleId filter is optional

  // Handle dynamic sorting
  let sortField = 'createdAt';
  let sortOrder = 'DESC';

  if (sort) {
    const sortOptions: Record<string, { field: string; order: 'ASC' | 'DESC' }> = {
      'discount-high-low': { field: 'discount', order: 'DESC' },
      'discount-low-high': { field: 'discount', order: 'ASC' },
      'name-asc': { field: 'name', order: 'ASC' },
      'name-desc': { field: 'name', order: 'DESC' },
      'merchant-name-asc': { field: 'merchant.businessName', order: 'ASC' },
      'merchant-name-desc': { field: 'merchant.businessName', order: 'DESC' },
    };

    if (sortOptions[sort]) {
      sortField = sortOptions[sort].field;
      sortOrder = sortOptions[sort].order;
    }
  }

  // Define query pipeline
  const pipeline = {
    where,
    include: [
      {
        model: db?.Merchant,
        as: "merchant",
        required: true, // Allows users without merchants to be included
        attributes: ["id", "businessName", "website", "description", "commercialRegistrationNumber", "brandLogo"],
        include: [
          {
            model: db?.Plan,
            as: "plan",
            required: true, // Allows merchants without plans to be included
            attributes: ["id", "pageTitle", "everyTimeDeposit", "everyDepositEarn", "offerEarning", "category", "groupBy", "promoPicture", "demoVideo", "thumbNailImage"],
            where: {
              ...(category ? { category } : {}),
              ...(groupByType ? { groupBy: groupByType } : {}),
            },
          },
        ],
      },
    ],
    attributes: { exclude: ["password"] },
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    order: [[sortField, sortOrder]],
    search,
    searchFields: ["email", "name", "firstName", "lastName", "mobileNumber"],
  };

  // Fetch users
  const users: any = await dynamicQueryGetMerchantService(db?.User, pipeline);

  return users;
};


const getUserAdminService = async(email: any) => {
  return await db?.Admin.findOne({ where: { email } }) || await db?.User.findOne({ where: { email } })
}

const getUserAdminByIdService = async(id: any) => {
  return await db?.Admin.findByPk(id) || await db?.User.findByPk(id)
}

const getUserAdminByEmailIdService = async(email: any, id:any) => {
  return await db?.Admin.findOne({ where: { email: email, id: id } }) || await db?.User.findOne({ where: { email: email, id: id } })
}

// get referral dashboard data 
const getReferralDashboardData = async (lang: string, userId: number) => {
  try {
    console.log("userId :::::::::", userId)
    // Fetch referral bonus from Wallets table
    const totalReferralBonus = await db.Wallet.sum('referralBonus', {
      where: { userId },
    });


    // Fetch referral earnings from ReferralCredited table
    const referralEarning = await db.ReferralCredited.sum('amount', {
      where: { user_id: userId, type: '1', status: 'completed',  },
    });

    // Fetch users who were referred by the current user
    const referredUsers = await db.User.findAll({
      attributes: [
        'id',
        'name',
        'referredBy',
        'firstName',
        'lastName',
        'profilePhoto',
        'mobileNumber',
        'createdAt' //  Add this field explicitly
      ],
      where: { referredBy: userId }, // Filter referred users
      limit: 5,
      order: [['createdAt', 'DESC']], // Ensure ordering works
      include: [
        {
          model: db.ReferralCredited,
          as: 'referralCredits',
          // attributes: ['id', 'amount'],
          required: false,
          limit: 1,
          separate: true
        },
      ],
    });    

    const formattedUsers = referredUsers.map((user: any) => {
      let userObj:any = {...user?.dataValues};
      if(user?.dataValues?.referralCredits?.[0]?.dataValues?.type === '2') {
        userObj = {
          ...user?.dataValues,
          referralCredits: user?.dataValues?.referralCredits?.[0]?.dataValues ?? {}
        }
        return userObj;
      } else {
        delete userObj?.referralCredits
        return userObj;
      }
    });


    // Generate signed URLs for profile photos
    const usersWithSignedUrls = await Promise.all(
      formattedUsers.map(async (user: any) => ({
        ...user,
        profilePhoto: user?.profilePhoto ? await getSignedUrl(user.profilePhoto) : null,
      }))
    );

    return {
      success: true,
      data: {
        referralBonus: totalReferralBonus,
        referralEarning: referralEarning || 0,
        users: usersWithSignedUrls
      },
      message: getTranslation(lang, "general.success"),
    };
  } catch (error: any) {
    console.error("Error fetching referral dashboard data:", error);
    return {
      success: false,
      message: getTranslation(lang, "general.error"),
    };
  }
};


// get the users ranking
const getUserRankingAndWaitingList = async (userId: number): Promise<WaitingListResponse> => {
  try {
    // Fetch users who are not approved and order them by ID
    const users = await db.User.findAll({
      attributes: ["id", "name", "email", "mobileNumber", "profilePhoto", "createdAt"],
      where: { isApproved: false },
      order: [["id", "ASC"]], // Ensure ordering for ranking
    });

    if (users.length === 0) {
      return { success: false, message: "No users found in the waiting list." };
    }

    // Assign rankings based on ID order
    const waitingList = users.map((user: any, index: number) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      mobileNumber: user.mobileNumber,
      profilePhoto: user.profilePhoto,
      createdAt: user.createdAt,
      waitingNumber: index + 1, // Ranking starts from 1
    }));

    // Find the current user's rank in the waiting list
    const currentUser = waitingList.find((user:any) => user.id === userId);
    const currentUserWaitingNumber = currentUser ? currentUser.waitingNumber : null;

    return {
      success: true,
      data: {
        waitingList,
        currentUserWaitingNumber,
      },
    };
  } catch (error: any) {
    console.error("Error fetching waiting list:", error);
    return {
      success: false,
      message: "Failed to fetch waiting list.",
    };
  }
};

// user ranking
const getUserRankingList = async (userId: number): Promise<any> => {
  try {
    // Fetch users who are not approved
    const users = await db.User.findAll({
      attributes: ["id", "name", "email", "mobileNumber", "profilePhoto", "createdAt"],
      where: { isApproved: false },
    });

    if (users.length === 0) {
      return { success: false, message: "No users found in the waiting list." };
    }

    // Fetch referral counts for each user
    const userRankings = await Promise.all(
      users.map(async (user: any) => {
        const referralCount = await db.User.count({ where: { referredBy: user.id } });
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          mobileNumber: user.mobileNumber,
          profilePhoto: user.profilePhoto,
          createdAt: user.createdAt,
          referralCount,
        };
      })
    );

    // Sort users by referral count (DESC), then by createdAt (ASC)
    userRankings.sort((a, b) => {
      if (b.referralCount !== a.referralCount) {
        return b.referralCount - a.referralCount; // Higher referrals come first
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(); // Earlier sign-ups get priority
    });

    // Assign waiting numbers
    const waitingList = userRankings.map((user, index) => ({
      ...user,
      rank: index + 1, // Rank starts from 1
    }));

    // Find the current user's ranking
    const currentUser = waitingList.find((user) => user.id === userId);
    const currentUserRanking = currentUser ? currentUser.rank : null;

    return {
      success: true,
      data: {
        waitingList,
        currentUserRanking,
      },
    };
  } catch (error: any) {
    console.error("Error fetching waiting list:", error);
    return {
      success: false,
      message: "Failed to fetch waiting list.",
    };
  }
};

// redeem referral bonus from user side 
const redeemReferralBonus = async (lang: string, userBody: any): Promise<any> => {
  try {
    const { referralOwnerId, walletId, redeemAmount } = userBody;
    const existingWallet: any = await db?.Wallet.findByPk(walletId);
    if (!existingWallet) {
      return { success: false, message: getTranslation(lang, "offer.walletNotFound") };
    }

    const targetAmount = Number(existingWallet?.targetAmount) || 0;
    console.log("Target Amount from Wallet :::::::", targetAmount);

    if (targetAmount <= 0) {
      return { success: false, message: getTranslation(lang, "offer.invalidTargetAmount") };
    }

    const totalReferralCredited = await db.ReferralCredited.sum("amount", {
      where: { user_id: referralOwnerId, type: "2" },
    });

    console.log("Total Referral Credited :::::::", totalReferralCredited);

    if (!totalReferralCredited || totalReferralCredited <= 0) {
      return { success: false, message: getTranslation(lang, "offer.noReferralBonus") };
    }

    const totalRedeemed = await db.Payment.sum("amount", {
      where: { userId: referralOwnerId, status: "redeemed", paymentType: "referralRedeem" },
    });

    console.log("Total Redeemed :::::::::", totalRedeemed);

    const remainingAmount = Number(totalReferralCredited) - (Number(totalRedeemed) || 0);
    if (remainingAmount <= 0) {
      return { success: false, message: getTranslation(lang, "offer.noRemainingBonus") };
    }

    console.log("Remaining Amount :::::::::", remainingAmount);

    const maxRedeemable = targetAmount * 0.2;
    console.log("Max Redeemable Amount (20% of targetAmount) :::::::::", maxRedeemable);

    if (!redeemAmount || redeemAmount <= 0) {
      return { success: false, message: getTranslation(lang, "offer.invalidRedeemAmount") };
    }

    if (redeemAmount > maxRedeemable) {
      return {
        success: false,
        message: getTranslation(lang, "offer.exceedsMaxRedeemable"),
        data: { maxRedeemable },
      };
    }

    if (redeemAmount > remainingAmount) {
      return {
        success: false,
        message: getTranslation(lang, "offer.exceedsAvailableBonus"),
        data: { remainingAmount },
      };
    }

    console.log("Final Redeemable Amount :::::::::", redeemAmount);

    const transaction = await db.sequelize.transaction();

    try {
      const updatedInvestedAmount = Number(existingWallet?.investedAmount) + redeemAmount;
      const updatedVoucherRedeemed = Number(existingWallet?.voucherRedeemed || 0) + redeemAmount;
      const isRedemptionCompleted = updatedVoucherRedeemed >= maxRedeemable;
      
      const walletUpdatePayload = {
        investedAmount: updatedInvestedAmount.toFixed(2),
        voucherRedeemed: updatedVoucherRedeemed,
        isRedemptionCompleted: isRedemptionCompleted,
      };
      
      const updatedWallet:any = await existingWallet.update(walletUpdatePayload, { transaction });

      const transactionId = uuidv4();
      const transData = await db.Payment.create(
        {
          userId: referralOwnerId,
          merchantId: existingWallet?.merchantId,
          walletId,
          amount: redeemAmount,
          status: "redeemed",
          method: "Referral Redemption",
          transactionType: "referralRedeem",
          transactionId: transactionId,
          paymentType: "referralRedeem",
          goalId: existingWallet?.goalId,
          goalName: existingWallet?.goalName,
          orderId: existingWallet?.orderId,
        },
        { transaction }
      );

      await transaction.commit();

      return {
        success: true,
        message: getTranslation(lang, "offer.bonusUpdated"),
        data: { redeemAmount, transData, wallet: updatedWallet },
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error: any) {
    console.error("Error redeeming referral bonus:", error);
    return {
      success: false,
      message: getTranslation(lang, "offer.failedToRedeem"),
    };
  }
};

const getReferralBonus = async (lang: string, userBody: any): Promise<any> => {
  try {
    const { referralOwnerId, walletId } = userBody;

    const existingWallet: any = await db?.Wallet.findByPk(walletId);
    if (!existingWallet) {
      return { success: false, message: getTranslation(lang, "offer.walletNotFound") };
    }

    if (existingWallet.isRedemptionCompleted) {
      return { success: false, message: getTranslation(lang, "offer.redemptionCompleted") };
    }

    const targetAmount = Number(existingWallet?.targetAmount) || 0;
    console.log("Target Amount from Wallet :::::::", targetAmount);

    if (targetAmount <= 0) {
      return { success: false, message: getTranslation(lang, "offer.invalidTargetAmount") };
    }

    const totalReferralCredited = await db.ReferralCredited.sum("amount", {
      where: { user_id: referralOwnerId, type: "2" },
    });

    console.log("Total Referral Credited :::::::", totalReferralCredited);

    if (!totalReferralCredited || totalReferralCredited <= 0) {
      return { success: false, message: getTranslation(lang, "offer.noReferralBonus") };
    }

    const totalRedeemed = await db.Payment.sum("amount", {
      where: { userId: referralOwnerId, status: "redeemed", paymentType: "referralRedeem" },
    });

    console.log("Total Redeemed :::::::::", totalRedeemed);

    const remainingAmount = Number(totalReferralCredited) - (Number(totalRedeemed) || 0);
    if (remainingAmount <= 0) {
      return { success: false, message: getTranslation(lang, "offer.noRemainingBonus") };
    }

    console.log("Remaining Amount :::::::::", remainingAmount);

    const maxRedeemable = targetAmount * 0.2;
    console.log("Max Redeemable Amount (20% of targetAmount) :::::::::", maxRedeemable);

    const currentVoucherRedeemed = Number(existingWallet.voucherRedeemed) || 0;
    console.log("Current Voucher Redeemed :::::::::", currentVoucherRedeemed);

    const remainingVoucherRedeemable = Math.max(0, maxRedeemable - currentVoucherRedeemed);
    console.log("Remaining Voucher Redeemable :::::::::", remainingVoucherRedeemable);

    if (remainingVoucherRedeemable <= 0) {
      return { success: false, message: getTranslation(lang, "offer.voucherRedemptionLimitReached") };
    }

    const redeemableAmount = Math.min(remainingAmount, remainingVoucherRedeemable);

    return {
      success: true,
      message: getTranslation(lang, "offer.bonusUpdated"),
      data: { redeemableAmount },
    };
  } catch (error: any) {
    console.error("Error fetching referral bonus:", error);
    return {
      success: false,
      message: getTranslation(lang, "offer.failedToRedeem"),
    };
  }
};

// update users table ranks
export const updateUserRanks = async (currentUserId:number, parentReferrerId: number): Promise<void> => {
  try {
    // Step 1: Get referrer of the new user from referral_credited table
    // const referrerData = await db.ReferralCredited.findOne({
    //   attributes: ["user_id"],
    //   where: { user_id: newUserId, status: "2" }, // Fetch who referred this user
    //   raw: true,
    // });

    // if (!referrerData) {
    //   console.log("No referrer found for this user.");
    //   return;
    // }

    // const referrerId = parentReferrerId;
    console.log(`New user ${currentUserId} was referred by ${parentReferrerId}`);

    // Step 2: Fetch all users and their referral counts from referral_credited table
    const referralCounts = await db?.ReferralCredited.findAll({
      attributes: [
        "user_id",
        [db.sequelize.fn("COUNT", db.sequelize.col("id")), "referralCount"],
      ],
      where: { status: "2" }, // Only count valid referrals
      group: ["user_id"], // Group by user_id
      raw: true,
    });

    if (!referralCounts.length) {
      console.log("No referral data found.");
      return;
    }

    // Step 3: Sort users by referral count (Descending order)
    referralCounts.sort((a, b) => b.referralCount - a.referralCount);

    // Step 4: Assign ranks based on sorted order
    for (let i = 0; i < referralCounts.length; i++) {
      const { user_id } = referralCounts[i];
      const rank = i + 1; // Rank starts from 1

      // Update userRank in the users table
      await db.User.update({ userRank: rank }, { where: { id: user_id } });
    }

    console.log("User ranks updated successfully!");
  } catch (error) {
    console.error("Error updating user ranks:", error);
  }
};


export default { 
  updateProfileService, 
  deleteProfileService, 
  getUsersService, 
  getUserAdminService, 
  getUserAdminByEmailIdService, 
  getUserAdminByIdService, 
  getAdminUsersService,
  getMerchantService,
  getReferralDashboardData,
  getUserRankingAndWaitingList,
  getUserRankingList,
  redeemReferralBonus,
  getReferralBonus
}
