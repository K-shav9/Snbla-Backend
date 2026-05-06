import { getTranslation } from '../utils/translationHelper';
import { db } from '../config/database';
import { generateOrderId } from '../utils/helpers';
import { Op, Transaction } from 'sequelize';
// import { verifyCode } from '../utils/twillioHandler';
import { getPaymentsService } from './payment.service';
import { getMasterSetting } from './common.service';
import { getSignedUrl } from '../utils/s3Upload';

export const generateNewOrderId = async (userId: any, merchantId: any) => {
    const walletData: any = await db?.Wallet?.findOne({
        order: [['createdAt', 'DESC']], // Fetch the most recent wallet entry
    });
    // Extract the last order ID or set to null if not available
    const lastOrderId = walletData?.orderId || null;
    console.log("lastOrderId :::::::", lastOrderId);
    
    // Extract the numeric part from the last order ID (ORD123 → 123)
    const lastNumber = lastOrderId !== null ? parseInt(lastOrderId.replace(/\D/g, ""), 10) : 0;
    console.log("lastNumber :::::::::;", lastNumber);
    
    // Start from the last number +1 or default to 1 if no previous order exists
    const startNumber = lastNumber ? lastNumber + 1 : 1;
    console.log("startNumber :::::::::;", startNumber);
    
    // Generate new order ID
    const orderId = generateOrderId(userId, merchantId);
    return orderId;
};

// create order id service
export const createOrderIdService = async (lang: string, reqBody: any) => {
    try {
        const { userId, merchantId=123 } = reqBody;
        const orderId:any = await generateNewOrderId(userId, merchantId);
        return { success: true, message: getTranslation(lang, "general.success"), orderId };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const createWalletService = async (lang: string, reqBody: any) => {
    try {
        const {
          userId,
          balance,
          method,
          merchantId,
          status,
          targetAmount,
          transactionId,
          orderId,
          goalId,
          reward,
        } = reqBody;

        console.log("Create wallet ::::::", reqBody);
        let targetGoalAmount: any;

        // Check if user or merchant exists
        const user = await db?.User.findByPk(userId);
        const merchant = await db?.Merchant?.findOne({ where: { userId } });

        if (!user && !merchant) {
            return { success: false, message: getTranslation(lang, "general.userNotFound") };
        }
        // Retrieve user's plan to determine target goal amount
        const planPayload: any = {};
        if (userId) planPayload.userId = userId;
        if (merchantId) planPayload.merchantId = merchantId;
        if (goalId) planPayload.goalId = goalId;

        const userPlan: any = await db?.UserPlan.findOne({ where: planPayload });
        // console.log("userPlan :::::::::", userPlan?.dataValues);
        targetGoalAmount = targetAmount ? targetAmount : userPlan?.dataValues?.plan?.totalAmount;
        console.log("targetGoalAmount ::::::::::", targetGoalAmount)
        const totalAddingAmount:any = Number(balance)+Number(reward);
        console.log("totalAddingAmount :::::::::", totalAddingAmount);
        // Calculate remaining amount
        let remainAmount = Number(targetGoalAmount) - totalAddingAmount;
        console.log("remainAmount ::::::::::", remainAmount)
        // Calculate invested amount
        let investedAmount = Number(targetGoalAmount) - Number(remainAmount);
        console.log("investedAmount ::::::::::", investedAmount)
        // Prepare search payload for finding an existing wallet
        let searchPayload: any = { userId, merchantId };
        if(goalId) searchPayload.goalId = typeof goalId !== 'string' ? `${goalId}` : goalId
        // note: commented for now
        if(orderId) searchPayload.orderId = orderId
        // console.log("searchPayload :::::::::::", searchPayload);
        // Check if a wallet with the same userId, merchantId exists
        const existingWallet: any = await db?.Wallet.findOne({ where: searchPayload });
        // console.log("existingWallet :::::::", existingWallet?.dataValues);

        if (existingWallet) {
            console.log("Existing wallets :::::::")
            investedAmount = Number(existingWallet?.investedAmount)+Number(balance);
            remainAmount = Number(existingWallet?.remainingAmount)-Number(balance);
            // Update the existing wallet with calculated investedAmount
            await existingWallet.update({
                balance: balance || existingWallet.balance,
                investedAmount: investedAmount, // Updated calculated value
                method: method || existingWallet.method,
                reward: reward,
                goalId: goalId ?? userPlan?.goalId,
                goalName: userPlan?.plan?.goalName,
                targetAmount: targetGoalAmount || existingWallet.targetAmount,
                remainingAmount: remainAmount,
                status: 'active'
            });
            console.log("Updating payment in create:::::::::::::::", existingWallet)
            // *********** lets update the payement here **************
            const paymentExData:any = db?.Payment?.findOne({ where: {
                transactionId: transactionId,
              }})
              let existingPayment:any;
              if(paymentExData) {
                  existingPayment =
                  transactionId &&
                    (await db?.Payment.update(
                      {
                        walletId: existingWallet?.id,
                        goalId: userPlan?.goalId,
                        goalName: userPlan?.plan?.goalName,
                        reward: reward,
                        totalAmount: Number(balance) + Number(reward),
                        isRecurring: userPlan?.plan?.isRecurring,
                      }, // Set the details here
                      {
                        where: {
                          transactionId: transactionId,
                        },
                      } // Find by transactionId
                    ));
              } else {
                // in case payment is not there so create it.
                await db?.Payment.create({
                    userId,
                    merchantId,
                    transactionType: "oneTime",
                    paymentType: "oneTime",
                    amount: Number(balance),
                    reward: Number(reward),
                    totalAmount: Number(balance),
                    isRecurring: false,
                    status: "SETTLED",
                    goalId: existingWallet?.goalId,
                    walletId: existingWallet?.id,
                    goalName: existingWallet?.goalName,
                    // contactName: user?.firstName ? `${user?.firstName} ${user?.lastName}` : "",
                    method: "credit card",
                    orderId: existingWallet.orderId,
                });
              }
            // Create reward transaction
            await db?.Payment.create({
                userId,
                merchantId,
                transactionType: "reward",
                paymentType: "reward",
                amount: Number(reward),
                reward: Number(reward),
                totalAmount: Number(reward),
                isRecurring: false,
                status: "SETTLED",
                goalId: existingWallet?.goalId,
                walletId: existingWallet?.id,
                goalName: existingWallet?.goalName,
                // contactName: user?.firstName ? `${user?.firstName} ${user?.lastName}` : "",
                method: "Reward",
                orderId: existingWallet.orderId,
            });
              
            console.log("existingPayment ::::::;", existingPayment)

            return {
                success: true,
                message: getTranslation(lang, "general.walletUpdated"),
                data: {...existingWallet.dataValues},
            };
        } else {
            console.log("Creating wallet ::::::::")
            // Generate a new order ID
            const newOrderId: any = await generateNewOrderId(userId, merchantId);
            console.log("orderId :::::", orderId, reward);
            // Create a new wallet with calculated investedAmount
            const wallet:any = await db?.Wallet.create({
                userId,
                merchantId,
                balance: balance || 0,
                investedAmount: investedAmount, // Updated calculated value
                method,
                reward: reward,
                status: "active",
                orderId: orderId ?? newOrderId,
                goalId: goalId ?? userPlan?.goalId,
                goalName: userPlan?.plan?.goalName,
                targetAmount: targetGoalAmount,
                remainingAmount: remainAmount
            });

            // *********** lets update the payement here **************
            const existingPayment =
            transactionId &&
              (await db?.Payment.update(
                {
                  walletId: wallet?.id ?? wallet?.id,
                  goalId: userPlan?.goalId,
                  goalName: userPlan?.plan?.goalName,
                  totalAmount: Number(balance) + Number(reward),
                //   contactName: user?.firstName ? `${user?.firstName} ${user?.lastName}`: "",
                  reward: reward,
                  paymentType: "oneTime",
                  isRecurring: userPlan?.plan?.isRecurring,
                }, // Set the walletId here
                {
                  where: {
                    transactionId: transactionId,
                  },
                } // Find by transactionId
              ));

              // Create reward transaction
                await db?.Payment.create({
                    userId,
                    merchantId,
                    transactionType: "reward",
                    paymentType: "reward",
                    amount: Number(reward),
                    reward: Number(reward),
                    totalAmount: Number(reward),
                    isRecurring: false,
                    status: "SETTLED",
                    goalId: wallet?.goalId,
                    walletId: wallet?.id,
                    goalName: wallet?.goalName,
                    // contactName: user?.firstName ? `${user?.firstName} ${user?.lastName}` : "",
                    method: "Reward",
                    orderId: wallet?.orderId || orderId,
                });
            console.log("existingPayment :::else:::", existingPayment)

            return {
                success: true,
                message: getTranslation(lang, "general.walletCreated"),
                data: {...wallet?.dataValues},
            };
        }
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

// redeem wallet amount
export const redeemWalletService = async (lang: string, reqBody: any) => {
    try {
        const { phoneNumber, otp, merchantId, redeemAmount, walletId, id } = reqBody;

        console.log("Redeem wallet ::::::", walletId, reqBody);

        // Step 1: for now using token Validate the user using OTP and phone number
        // const otpRecord = {success: true, message: "verifired"} // await verifyCode(phoneNumber, otp);
        // console.log("otpRecord :::::::::", otpRecord)
        // if (!otpRecord?.success) {
        //     return { success: false, message: getTranslation(lang, "twilio.invalid_or_expired_otp") };
        // }

        // Step 2: Retrieve the user based on the phone number
        const user = await db?.User.findByPk(id);

        if (!user) {
            return { success: false, message: getTranslation(lang, "user.not_found") };
        }

        const userId = user.id; // Extract user ID after verification

        // Step 3: Check if the user exists in the user_relations table
        const userRelation = await db?.UserRelation?.findOne({ where: { userId, merchantId } });
        // const userPlan:any = await db?.UserPlan?.findOne({ where: { userId, merchantId } });

        if (!userRelation) {
            return { success: false, message: getTranslation(lang, "user.notLinkedToMerchant") };
        }
        // Step 4: Validate if merchant exists
        const merchant = await db?.Merchant?.findByPk(merchantId);

        if (!merchant) {
            return { success: false, message: getTranslation(lang, "merchant.not_found") };
        }

        // Step 5: Find the wallet for the given user and merchant
        const wallet: any = await db?.Wallet.findByPk(Number(walletId));  //db?.Wallet.findOne({ where: { userId: id, merchantId, id: walletId } });

        if (!wallet) {
            return { success: false, message: getTranslation(lang, "general.walletNotFound") };
        }

        console.log("wallet ::::::", wallet);

        // Step 6: Check if the redeem amount is greater than the wallet balance
        if (Number(wallet.investedAmount) < redeemAmount) {
            return { success: false, message: getTranslation(lang, "general.insufficientBalance") };
        }

        // Step 7: Deduct the redeem amount from the wallet balance
        const redeemedAmount = redeemAmount;
        wallet.investedAmount -= redeemAmount;
        wallet.redeemedAmount = redeemAmount;
        wallet.status = wallet.remainingAmount === 0 ? "redeemed" : "active";
        await wallet.save();

        // Step 8: Log the redemption transaction in the Payment table
        await db?.Payment.create({
            userId,
            merchantId,
            transactionType: "walletRedeem",
            paymentType: "walletRedeem",
            amount: redeemedAmount,
            totalAmount: redeemedAmount,
            status: "redeemed",
            goalId: wallet?.goalId,
            goalName: wallet?.goalName,
            method: "Wallet Redeemption",
            orderId: wallet.orderId,
        });

        return {
            success: true,
            message: getTranslation(lang, "general.walletRedeemed"),
            data: {
                redeemedAmount: redeemedAmount,
                remainingBalance: wallet.investedAmount,
            }
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.generalFailure") };
    }
};

export const getWalletsForUserService = async (lang: string, userId: number) => {
    try {
        // Get all wallets associated with the user
        const wallets = await db?.Wallet.findAll({ where: { userId } });

        if (wallets.length === 0) {
            return { success: false, message: getTranslation(lang, "general.walletNotFound") };
        }

        return { success: true, wallets: wallets.map(wallet => wallet.dataValues) };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const getWalletsForMerchantService = async (lang: string, merchantId: number) => {
    try {
        // Find the merchant by ID
        const merchant = await db?.Merchant?.findByPk(merchantId);

        if (!merchant) {
            return { success: false, message: getTranslation(lang, "general.merchantNotFound") };
        }

        // Get wallets associated with the userId of the merchant
        const wallets = await db?.Wallet.findAll({ where: { userId: merchant.userId } });

        if (wallets.length === 0) {
            return { success: false, message: getTranslation(lang, "general.walletNotFound") };
        }

        return { success: true, wallets: wallets.map(wallet => wallet.dataValues) };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};
// direct update wallet by wallet Id
export const updateWalletService = async (lang: string, walletId: number, reqBody: any) => {
    try {
        const { balance, method, status, amount } = reqBody;

        // Find the wallet to update
        let wallet: any = await db?.Wallet.findByPk(walletId);

        if (!wallet) {
            // Create a new wallet if it does not exist
            wallet = await db?.Wallet.create({
                id: walletId,
                balance: amount,
                method,
                status
            });

            return {
                success: true,
                message: getTranslation(lang, "general.walletCreated"),
                ...wallet.dataValues
            };
        }

        // Update the existing wallet details
        wallet.method = method ?? wallet.method;
        wallet.status = status ?? wallet.status;
        wallet.balance = amount;

        await wallet.save();

        return {
            success: true,
            message: getTranslation(lang, "general.walletUpdated"),
            ...wallet.dataValues
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

// it is being used to update the user wallets
export const updateUserWalletService = async (lang: string, reqBody: any) => {
    try {
        const {
          userId,
          balance,
          method,
          merchantId,
          walletId,
          status,
          transactionId,
          orderId,
          goalId,
          reward,
          id
        } = reqBody;
        console.log("Update wallet ::::::");
        const requestUser:any = await db?.User?.findByPk(userId)
        console.log("requestUser :::::", requestUser);

        // Construct search criteria
        const searchCriteria: any = { userId };
        if (merchantId) searchCriteria.merchantId = merchantId;
        // if (goalId) searchCriteria.goalId = `${goalId}`;

        // Find the existing wallet
        const existingWallet: any = await db?.Wallet.findByPk(walletId);
        // percentageOff
        if (!existingWallet) {
            return { success: false, message: getTranslation(lang, "general.walletNotFound") };
        }

        // Not in use now will use if we require to save total rewards
        const updatedReward:any = Number(existingWallet?.reward)+Number(reward);

        console.log("existingWallet ::::::::", existingWallet?.targetAmount);

        // Retrieve the user's current plan
        const userPlan: any = await db?.UserPlan.findOne({ where: searchCriteria });
        console.log("userPlan ::::::::", userPlan?.dataValues);
        if (!userPlan) {
            return { success: false, message: getTranslation(lang, "general.userPlanNotFound") };
        }

        // Calculate cashback based on the user's plan offer
        // const cashbackPercentage = userPlan?.offer?.cashbackPercentage || 0;
        console.log("cashbackPercentage ::::::");
        // const cashbackAmount = (balance * cashbackPercentage) / 100;
        // console.log("cashbackAmount :::::", cashbackAmount);

        // Calculate the actual amount being added
        const totalAdded = Number(balance) + Number(reward);
        console.log("existingWallet.remainingAmount :::::::", existingWallet.remainingAmount, totalAdded)
        let newRemainingAmount = Number(existingWallet.remainingAmount) - Number(totalAdded);
        let overGoalAmount = 0;

        console.log("newRemainingAmount (before check) ::::::", newRemainingAmount);
        let investedAmount = Number(existingWallet.targetAmount) - newRemainingAmount;
        let savedMoney = Number(existingWallet.balance) + Number(balance);
        console.log("investedAmount ::::::::", investedAmount);
        // if (investedAmount <= 0) investedAmount = 0;
        let isWalletCompleted:any=false;
        // Handle overGoalAmount properly
        if ((newRemainingAmount <= 0) || Number(investedAmount) === Number(existingWallet.targetAmount)) {
            overGoalAmount = Math.abs(newRemainingAmount);
            newRemainingAmount = 0;
            isWalletCompleted=true;
            await existingWallet.update({
                balance: savedMoney ?? balance,
                lastGoal: Number(existingWallet.targetAmount || 0),
                overGoalAmount: Number(existingWallet.overGoalAmount || 0) + overGoalAmount,
                isGoalCompleted: true,
                reward: updatedReward?.toFixed(2) ?? Number(reward),
                remainingAmount: newRemainingAmount?.toFixed(2),
                investedAmount: investedAmount?.toFixed(2),
                status: "completed",
                isVoucherEnabled: true,
            });
        } else {
            const {referrerBonus, welcomeBonus}:any = await getMasterSetting();
            let walletPayloadData:any = {
                balance: savedMoney ?? balance,
                orderId,
                method: method ?? existingWallet.method,
                reward: updatedReward?.toFixed(2) ?? Number(reward),
                remainingAmount: newRemainingAmount?.toFixed(2),
                investedAmount: investedAmount?.toFixed(2),
                overGoalAmount: 0,
                status: "SETTLED",
            }
            if (!requestUser?.isWalletCreated) walletPayloadData.referralBonus = referrerBonus;

            if (existingWallet?.dataValues) {
                if (!requestUser?.isWalletCreated) {
                    const updatedBonus =  requestUser?.id && await db.ReferralCredited.update({ status: 'completed' }, {
                            where: {
                                user_id: requestUser?.id,
                                status: 'pending'
                            },
                        });
                    const updatedRef = requestUser?.referredBy && await db.ReferralCredited.update({ status: 'completed' }, {
                        where: {
                            user_id: requestUser?.referredBy,
                            status: 'pending'
                        },
                    });

                    await db.User.update({ isWalletCreated: true }, { where: { id: requestUser?.id } })

                    if (updatedBonus[0] > 0 && updatedRef[0] > 0) {
                        console.log("Referral credit transaction updated successfully");
                    } else {
                        console.log("No matching record found or no changes made", updatedBonus, updatedRef);
                    }
                }
            }
            await existingWallet.update(walletPayloadData);
        }

        // Check if a payment with the same transactionId exists
        const existingPayment: any = await db?.Payment.findOne({
            where: { transactionId, paymentType: "oneTime" },
        });

        if (existingPayment) {
            console.log("update payment ::::::")
            const payloadExisting:any = {
                walletId: walletId,
                goalId: userPlan?.goalId,
                goalName: userPlan?.plan?.goalName,
                reward: reward,
                totalAmount: Number(balance) + Number(reward),
                isRecurring: false,
                amount: balance,
                // contactName: requestUser?.firstName && `${requestUser?.firstName} ${requestUser?.lastName}`,
                merchantId: userPlan?.merchantId,
            };
            const exisPayment:any = await db?.Payment.update(payloadExisting, { where: { transactionId: transactionId } });
            console.log("exisPayment :::::::::::", exisPayment);
        } else {
           const newPayment:any = await db?.Payment.create({
                walletId: existingWallet?.id ?? walletId,
                goalId: goalId,
                goalName: userPlan?.plan?.goalName,
                reward: reward,
                totalAmount: Number(balance) + Number(reward),
                isRecurring: userPlan?.plan?.isRecurring,
                amount: balance,
                method: method || "credit_card",
                orderId: orderId,
                status: status || "SETTLED",
                paymentType: userPlan?.paymentType || "oneTime",
                transactionId: transactionId,
                // contactName: requestUser?.firstName && `${requestUser?.firstName} ${requestUser?.lastName}`,
                userId: userPlan?.userId,
                merchantId: userPlan?.merchantId,
            });
            console.log("newPayment ::::::::", newPayment)
        }

        // Create reward transaction
        const rewardPayment:any = reward && await db?.Payment.create({
            userId,
            merchantId,
            transactionId,
            transactionType: "reward",
            paymentType: "reward",
            amount: Number(reward),
            totalAmount: Number(reward),
            isRecurring: false,
            walletId: walletId,
            status: "SETTLED",
            reward:  Number(reward),
            goalId: existingWallet?.goalId,
            goalName: existingWallet?.goalName,
            // contactName: requestUser?.firstName && `${requestUser?.firstName} ${requestUser?.lastName}`,
            method: "Reward",
            orderId: existingWallet.orderId,
        });
        console.log("rewardPayment :::::::::", rewardPayment?.dataValues);

        return {
            success: true,
            isWalletCompleted: isWalletCompleted,
            message: getTranslation(lang, "general.walletUpdated"),
            data: existingWallet.dataValues,
        };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const deleteWalletService = async (lang: string, walletId: number) => {
    try {
        const wallet = await db?.Wallet.findByPk(walletId);

        if (!wallet) {
            return { success: false, message: getTranslation(lang, "general.walletNotFound") };
        }

        await wallet.destroy();

        return { success: true, message: getTranslation(lang, "general.walletDeleted") };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

// New getWalletsService for listing wallets
export const getWalletsService = async (lang: string, query: any) => {
    const { page = 1, limit = 10, sort = "createdAt", order = "DESC", userId, merchantId, isAdmin = false, walletId, isGoalCompleted, search } = query;

    const where: any = {};

    if (userId) where.userId = userId;
    if (merchantId) where.merchantId = merchantId;
    if (walletId) where.id = walletId;
    if (isGoalCompleted) where.isGoalCompleted = isGoalCompleted;

    if (search) {
        where[Op.or] = [
            { goalName: { [Op.iLike]: `%${search}%` } },
            { id: { [Op.iLike]: `%${search}%` } },
            { userId: { [Op.iLike]: `%${search}%` } },
            { "$user.email$": { [Op.iLike]: `%${search}%` } },
            { status: { [Op.iLike]: `%${search}%` } },
            { method: { [Op.iLike]: `%${search}%` } },
            { "$user.name$": { [Op.iLike]: `%${search}%` } },
            { "$merchants.businessName$": { [Op.iLike]: `%${search}%` } },
        ];
    }

    try {
        // Run count() and findAll() in parallel for better performance
        const countPromise = db?.Wallet.count({ where });
        const dataPromise = db?.Wallet.findAll({
            where,
            include: [
                {
                    model: db?.User,
                    as: "user",
                    attributes: ["id", "name", "email", "address"],
                },
                {
                    model: db?.Merchant,
                    as: "merchants",
                    attributes: ["id", "userId", "businessName", "brandLogo"],
                    include: [
                        {
                            model: db?.Plan,
                            as: "plan",
                            attributes: ["id", "offerEarning", "promoPicture"]
                        }
                    ]
                }
            ],
            attributes: [
                "id", "userId", "merchantId", "balance", "isGoalCompleted", "targetAmount", "remainingAmount", "investedAmount",
                "orderId", "status", "method", "goalId", "goalName", "reward", "percentageOff", "createdAt", "updatedAt", "isRedemptionCompleted", "voucherRedeemed",
                "voucherCode"
            ],
            order: [[sort, order]],
            limit: parseInt(limit),
            offset: (parseInt(page) - 1) * parseInt(limit),
            raw: true,
            nest: true,
        });

        const [totalCount, wallets] = await Promise.all([countPromise, dataPromise]);

        if (!wallets.length) {
            return { success: false, message: getTranslation(lang, "general.walletNotFound"), data: [] };
        }

        // Optimize S3 Signed URLs fetching
        const updatedData = await Promise.all(
            wallets.map(async (wallet: any) => {
                const [resolvedBrandLogo, resolvedCoverImage] = await Promise.all([
                    wallet?.merchants?.brandLogo ? getSignedUrl(wallet.merchants.brandLogo) : null,
                    wallet?.merchants?.plan?.promoPicture ? getSignedUrl(wallet.merchants.plan.promoPicture) : null
                ]);

                const detailedData: any = {
                    ...wallet,
                    merchants: {
                        ...wallet.merchants,
                        brandLogo: resolvedBrandLogo || wallet.merchants?.brandLogo,
                        offer: {
                            id: wallet?.merchants?.plan?.id,
                            offerEarning: wallet?.merchants?.plan?.offerEarning,
                            goalName: wallet.goalName,
                            coverImage: resolvedCoverImage || wallet?.merchants?.plan?.promoPicture,
                        }
                    },
                    voucherCode: isAdmin ? wallet?.voucherCode : (wallet?.isGoalCompleted ? wallet?.voucherCode : null),
                };
                delete detailedData?.merchants?.plan;
                return detailedData;
            })
        );

        return {
            success: true,
            message: getTranslation(lang, "general.success"),
            data: updatedData,
            pagination: {
                total: totalCount,
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalCount / parseInt(limit)),
            }
        };
    } catch (error: any) {
        console.error("Error in getWalletsService:", error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

// get the goal completed list based on user and merchant
export const getCompletedGoalsWalletsService = async (lang: string, query: any) => {
    const { userId, merchantId } = query;
    const where: any = { isGoalCompleted: true };

    if (userId) where.userId = userId;
    if (merchantId) where.merchantId = merchantId;

    if(!userId || !merchantId) {
        return { success: false, message: getTranslation(lang, 'general.userMerchantNotFound') }
    }

    try {
        const wallets:any = await getWalletsService(lang, where)
        
        if (!wallets || wallets?.data?.length === 0) {
            return { success: false, message: getTranslation(lang, 'general.goalNotFound') };
        }
        return {
            success: true,
            message: getTranslation(lang, 'general.success'),
            data: wallets?.data,
            pagination: wallets?.pagination,
        };
    } catch (error) {
        console.error(error);
        return { success: false, message: getTranslation(lang, 'general.failure') };
    }
};
// get wallets transactions 
export const getTransactionsByWalletsService = async (lang: string, query: any) => {
    const { walletIds, page = 1, limit = 10 } = query;

    if (!walletIds || !Array.isArray(walletIds) || walletIds.length === 0) {
        return { success: false, message: getTranslation(lang, 'general.invalidRequest') };
    }

    const offset = (page - 1) * limit;

    try {
        const transactions = await db?.Payment.findAndCountAll({
            where: { walletId: walletIds },
            include: [
                {
                    model: db?.Wallet,
                    as: 'wallet',
                    attributes: ['id', 'userId', 'merchantId', 'balance'],
                    include: [
                        { model: db?.User, as: 'user', attributes: ['id', 'name', 'email'] },
                        { model: db?.Merchant, as: 'merchants', attributes: ['id', 'businessName'] },
                    ],
                },
            ],
            attributes: [
                'id', 'walletId', 'amount', 'transactionType', 'status', 'paymentMethod',
                'transactionDate', 'createdAt', 'updatedAt'
            ],
            limit,
            offset,
            order: [['transactionDate', 'DESC']],
        });

        if (!transactions || transactions.rows.length === 0) {
            return { success: false, message: getTranslation(lang, 'general.noTransactionsFound') };
        }

        return {
            success: true,
            message: getTranslation(lang, 'general.success'),
            data: transactions.rows.map((transaction: any) => transaction.toJSON()),
            pagination: {
                total: transactions.count,
                page: parseInt(page, 10),
                limit: parseInt(limit, 10),
            },
        };
    } catch (error) {
        console.error(error);
        return { success: false, message: getTranslation(lang, 'general.failure') };
    }
};

// users dashboard data 
export const getUserFinancialSummaryService = async (lang: string, userId: number) => {
    try {
        if (!userId) {
            return { success: false, message: getTranslation(lang, "general.invalid_user") };
        }

        // Get user's wallets with limit 5
        const query = { limit: 5, userId, isHome: true };
        const wallets: any = await getWalletsService(lang, query);
        const walletData = wallets?.data || [];

        console.log("walletData :::::::::", walletData)
        // Calculate total balance from wallets
        const totalBalance = walletData?.reduce((sum: number, wallet: any) => Number(sum) + (wallet?.investedAmount || 0), 0);
        console.log("totalBalance :::::::::", totalBalance)
        const activeWallets = walletData?.slice(0, 4);

        // Get user plan details
        const userPlan: any = await db.UserPlan.findOne({ where: { userId } });
        const planDetails: any = userPlan?.planId ? await db?.Plan?.findOne({ where: { id: userPlan.planId } }) : null;

        // Calculate saved money based on plan rewards
        const rewardPercentage = planDetails?.offerEarning || 0;
        const savedMoney = walletData.reduce((sum: number, wallet: any) => sum + ((wallet.investedAmount || 0) * rewardPercentage / 100), 0);

        // Calculate total rewards earned
        const totalRewards = (await db.Wallet.sum("reward", {
            where: {
                userId,
                // status: { [Op.or]: ["SETTLED", "active", "redeemed"] },
            },
        })) || 0;

        // Get total saved money from wallets (sum of balances)
        const totalSavedMoney = (await db.Wallet.sum("balance", { where: { userId } })) || 0;

        // Get total balance 30 days ago
        const balance30DaysAgo = (await db.Wallet.sum("balance", {
            where: {
                userId,
                updatedAt: { [Op.lte]: new Date(new Date().setDate(new Date().getDate() - 30)) },
            },
        })) || 0;

        // Calculate percentage change in wallet balance over last 30 days
        let walletPercentageChange = 0;
        if (balance30DaysAgo > 0) {
            walletPercentageChange = ((totalSavedMoney - balance30DaysAgo) / balance30DaysAgo) * 100;
        } else if (totalSavedMoney > 0) {
            walletPercentageChange = 100; // If no previous balance but current balance exists, it's a full increase
        }

        // Get last 4 transactions
        const recentTransactions:any = await getPaymentsService(lang, query)

        return {
            success: true,
            message: getTranslation(lang, "general.success"),
            data: {
                totalBalance: totalBalance?.toFixed(2),
                // savedMoney: savedMoney,
                totalRewards: totalRewards?.toFixed(2),
                totalSavedMoney: totalSavedMoney?.toFixed(2), // Added total saved money
                walletPercentageChange: walletPercentageChange.toFixed(2), // Added wallet balance percentage change
                activeWallets,
                recentTransactions: recentTransactions?.data,
            },
        };
    } catch (error) {
        console.error("Error in getUserFinancialSummaryService:", error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};


// initiate user wallet service
export const initiateUserWalletService = async (lang: string, reqBody: any) => {
    try {
        const { userId, balance = 0, method = "", merchantId, reward, orderId, goalId, offerPercentage, goalName, isRecurring, targetAmount } = reqBody;
        // const referralAmount = 50;
        console.log("Wallet init :::::::", userId, balance, method, merchantId);
        // const user:any = await db?.User?.findByPk(userId)

        const userPlan:any = await db?.UserPlan?.findOne({
            where: {
                userId,
                merchantId
            }
        });


        const remainAmount:any = (balance && reward) ? (Number(targetAmount)-(Number(balance)+Number(reward)))?.toFixed(2) : targetAmount

        const walletPayload:any = {
            userId,
            merchantId,
            balance,
            targetAmount: targetAmount || userPlan?.dataValues?.plan?.price || 0.0,
            remainingAmount: remainAmount,
            orderId,
            percentageOff: offerPercentage,
            investedAmount: 0,
            goalId,
            goalName,
            status: 'active',
            method,
            isRecurring
        }

        // if(!user?.isWalletCreated) walletPayload.referralBonus = referralAmount;

        const wallet = await db?.Wallet.create(walletPayload);

        // if (wallet?.dataValues) {
        //     if (!user?.isWalletCreated) {
        //         const updatedReferralCreditTransaction = await db.ReferralCredited.update(
        //             {
        //                 // amount: referralAmount,
        //                 type: "2",
        //                 status: 'completed'
        //             },
        //             {
        //                 where: {
        //                     user_id: userId,
        //                 },
        //             }
        //         );
        //         await user.update({ isWalletCreated: true });

        //         if (updatedReferralCreditTransaction[0] > 0) {
        //             console.log("Referral credit transaction updated successfully");
        //         } else {
        //             console.log("No matching record found or no changes made");
        //         }
        //     }
        // }

        return {
            success: true,
            message: getTranslation(lang, "general.walletCreated"),
            data: wallet?.dataValues
        };
    } catch (error: any) {
        console.error(error);
        return {
            success: false,
            message: getTranslation(lang, "general.failure")
        };
    }
};

//add voucher code of a particular wallet

export const addVoucherService=async(lang:string,{walletId, merchantId, voucherCode})=>{
    try{
        //check if the wallet already exists
        const wallet=await db?.Wallet.findByPk(walletId)
        if(!wallet){
            return{success:false,message:getTranslation(lang,"general.walletNotFound" )}
        }
        console.log("vouchhhreerer",voucherCode)
        //check if the voucher already exists
        if(wallet.voucherCode){
             return{success:false,message:getTranslation(lang,"general.voucherExists")}
        }
        //if goal is completed only then the voucher will be enabled

        const isVoucherEnabled=wallet.isGoalCompleted? true:false;
   
        //add new voucher if it does not exists
        await wallet.update({voucherCode:voucherCode,isVoucherEnabled});
        return{
            success:true,
            message:getTranslation(lang,"general.voucherAdded"),
            data:voucherCode
        }
    }
    catch(error:any){
       console.error(error);
        return {
            success: false,
            message: getTranslation(lang, "general.failure")
        };
    }

}