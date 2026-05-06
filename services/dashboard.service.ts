import { QueryTypes } from "sequelize";
import { db } from "../models";
import { getSignedUrl } from "../utils/s3Upload";

export const getDashboardStatsData = async (userBody: any) => {
  try {
    const { id } = userBody;

    if (!id) {
      return {
        success: false,
        message: "User ID is required",
      };
    }

    const query = `
        SELECT 
            (SELECT COUNT(*) FROM user_relations WHERE merchantId = :id AND isActive = true AND deletedAt IS NULL) AS total_users,
            (SELECT COUNT(*) FROM wallets WHERE merchantId = :id) AS total_wallets,
            (SELECT COUNT(*) FROM payments WHERE merchantId = :id) AS total_transactions;
    `;

    // Execute the raw query with parameter binding for security
    const [result] = await db.sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: { id },
    });

    return {
      success: true,
      data: result,
    };
  } catch (error: any) {
    console.error("Error fetching user-specific dashboard stats:", error);
    return {
      success: false,
      message: "Failed to fetch dashboard stats for the user",
      error: error.message,
    };
  }
};


export const getAdminDashboardStatsData = async (userBody: any) => {
  try {
    const { roleId = 3 } = userBody;
    console.log("userBody ::::::", userBody)
    let query = '';
    if (roleId === 1) {
      query = `
        SELECT 
          (SELECT COUNT(*) FROM users WHERE "roleId" = 3 AND "isActive" = TRUE AND "deletedAt" IS NULL) AS total_users,
          (SELECT COUNT(*) FROM users WHERE "roleId" = 2 AND "isActive" = TRUE AND "deletedAt" IS NULL) AS total_merchants,
          (SELECT COUNT(*) FROM payments) AS total_transactions,
          (SELECT COUNT(*) FROM wallets) AS total_wallets,
          (SELECT COALESCE(SUM(amount), 0) FROM payments) AS total_transaction_amounts,
          (SELECT COALESCE(SUM(reward), 0) FROM wallets) AS total_rewards,
          (SELECT COALESCE(SUM("referralBonus"), 0) FROM wallets WHERE "referralBonus" IS NOT NULL) AS welcome_bonus_amounts,
          (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'referral_reward') AS referral_rewards_amounts
      `;
    } else if (roleId === 2) {
      query = `
        SELECT 
          (SELECT COUNT(*) FROM users WHERE "isActive" = TRUE AND "deletedAt" IS NULL) AS total_users, 
          (SELECT COUNT(*) FROM payments) AS total_transactions,
          (SELECT COUNT(*) FROM wallets WHERE "status" = 'active') AS active_wallets,
          (SELECT COUNT(*) FROM users WHERE "referralCode" IS NOT NULL AND "isActive" = TRUE AND "deletedAt" IS NULL) AS total_referral
      `;
    } else {
      query = `
        SELECT 
          (SELECT COUNT(*) FROM users WHERE "roleId" = 3 AND "isActive" = TRUE AND "deletedAt" IS NULL) AS total_users,
          (SELECT COUNT(*) FROM users WHERE "roleId" = 2 AND "isActive" = TRUE AND "deletedAt" IS NULL) AS total_merchants,
          (SELECT COUNT(*) FROM payments) AS total_transactions,
          (SELECT COUNT(*) FROM wallets) AS total_wallets
      `;
    }

    const [result] = await db.sequelize.query(query, {
      type: QueryTypes.SELECT,
    });

    console.log("result:::::", result);

    return {
      success: true,
      data: result,
    };
  } catch (error: any) {
    console.error("Error fetching admin dashboard stats:", error);
    return {
      success: false,
      message: "Failed to fetch dashboard stats for the admin",
      error: error.message,
    };
  }
};

export const getActiveUsersDetails = async (userBody: any) => {
  try {
    const { roleId = 3 } = userBody;

    // Get the total count of active users with roleId 3
    const countQuery = `
      SELECT COUNT(*) AS total_users 
      FROM users 
      WHERE "roleId" = :roleId AND "isActive" = true;
    `;
    const [countResult]: any = await db.sequelize.query(countQuery, {
      type: QueryTypes.SELECT,
      replacements: { roleId },
    });
    const totalUsers = countResult?.total_users;

    // Fetch a random selection of 4 or 5 active users with profilePhoto
    const limit = Math.floor(Math.random() * 2) + 4; // Random 4 or 5 users

    const usersQuery = `
      SELECT 
        id,
        name,
        email,
        "profilePhoto"
      FROM users
      WHERE "roleId" = :roleId AND "isActive" = true
      ORDER BY RANDOM() 
      LIMIT :limit;
    `;

    const users = await db.sequelize.query(usersQuery, {
      type: QueryTypes.SELECT,
      replacements: { roleId, limit },
    });

    const usersWithPhotos = await Promise.all(
      users.map(async (user: any) => ({
        ...user,
        profilePhoto: user.profilePhoto ? await getSignedUrl(user.profilePhoto) : null,
      }))
    );

    console.log("usersWithPhotos:::::", usersWithPhotos);

    return {
      success: true,
      totalUsers,      // Total count of active users with roleId 3
      users: usersWithPhotos, // Random 4 or 5 active users with profile photos
    };
  } catch (error: any) {
    console.error("Error fetching active users:", error);
    return {
      success: false,
      message: "Failed to fetch active users",
      error: error.message,
    };
  }
};
