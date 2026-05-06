import { getTranslation } from '../utils/translationHelper';
import { db } from '../config/database';
import { dynamicQueryService } from './common.service';
import { decryptCard, isEncryptedPattern, isValidMaskedCardNumber, maskCardNumber } from '../utils/helpers';
import { Op } from 'sequelize';

// create wallet service
export const updatePaymentService = async (lang: string, reqBody: any) => {
    try {
        const { order_id, userId, amount, status, trans_id, walletId, goalId, hash, stack, method, id, merchantId, paymentType, card, isMobile } = reqBody;

        // wallet payload to update wallet
        // let walletPayload = {
        //     amount: amount,
        //     method: method ?? 'card',
        //     status,
        // }
        // wallet details
        // let wallet: any = await db?.Wallet?.findOne({
        //     where: {
        //         orderId: order_id
        //     }
        // })

        // console.log("wallet ::::::::", wallet)
        delete stack?.client_key;
        delete stack?.hash;
        // payment payload from edfa response 
        const paymentPayload: any = {
            amount,
            status,
            userId,
            merchantId,
            paymentType: paymentType || "oneTime",
            orderId: order_id,
            method: method ?? 'credit_card',
            transactionId: trans_id,
            hash: hash ?? '',
            stack: stack ?? reqBody,
            cardNumber: card,
            walletId: walletId
        }

        if(merchantId) paymentPayload.merchantId = merchantId;
        if(walletId) paymentPayload.walletId = walletId;
        if(goalId) paymentPayload.goalId = goalId;
        // if(reqBody?.roleId === 3) paymentPayload.userId = id;
        if(userId) paymentPayload.userId = userId;

        // console.log("paymentPayload ::::update payment::::", paymentPayload)
      // Check if a payment with the same transactionId exists
      const existingPayment = trans_id && await db?.Payment.findOne({
        where: { transactionId: trans_id }
      });
      let paymentResult:any;
      if (existingPayment) {
        existingPayment.status = status;
        existingPayment.walletId = walletId;
        existingPayment.amount = amount;
        existingPayment.stack = stack;
        existingPayment.cardNumber = card;
        existingPayment.orderId = order_id;
        // Update the existing payment
        console.log("updating payments ::::::::::", existingPayment)
        paymentResult = await existingPayment.update(paymentPayload);
      } else {
        console.log("creating payment ::::::::::", paymentPayload);
        // Create a new payment
        paymentResult = await db?.Payment.create(paymentPayload);
      }

        // update wallet with walletId
        // let updateWallet = await updateWalletService(lang, wallet?.id, walletPayload)

        // console.log("UpdateWallet ::::::", updateWallet)

        if (!paymentResult) {
            return { success: false, message: getTranslation(lang, "general.userNotFound") };
        }

        return { success: true, message: getTranslation(lang, "general.success"), data: paymentResult?.dataValues };
    } catch (error: any) {
        console.error(error);
        return { success: false, message: getTranslation(lang, "general.failure") };
    }
};

export const getPaymentsService = async (lang: string, query: any) => {
  const { 
    page = 1, 
    limit = 10, 
    sort = "createdAt", 
    order = "DESC", 
    userId, 
    merchantId, 
    trans_id, 
    walletId, 
    isInternal = false, 
    isHome = false 
  } = query;

  console.log("isInternal :::::::::", isInternal);

  const where: any = {};
  const rewardTypeList: any = ["oneTime"];

  if (!walletId) rewardTypeList.push("reward");

  if (userId) where.userId = Number(userId);
  if (walletId) where.walletId = Number(walletId);
  if (trans_id) where.transactionId = trans_id;
  if (merchantId) where.merchantId = merchantId;
  
  where.paymentType = { [Op.in]: rewardTypeList };

  try {
    if (isInternal) {
      console.log("inside payment get");
      const payment = await db.Payment.findOne({
        where: { transactionId: trans_id },
        raw: true,
      });

      return {
        success: true,
        message: getTranslation(lang, "general.success"),
        data: payment,
      };
    }

    const payments: any = await dynamicQueryService(db.Payment, {
      where,
      include: [
        {
          model: db.User,
          as: "user",
          attributes: ["id", "name", "email", "address", "mobileNumber"],
          // include: [
          //   {
          //     model: db.UserPlan, // Fetch UserPlan through User
          //     as: "user_plans",
          //     attributes: ["id", "plan", "frequency", "goalId"],
          //     where: merchantId ? { merchantId } : undefined, // Filter by merchantId if provided
          //     required: false, // Ensure it doesn't exclude results if UserPlan is missing
          //   },
          // ],
        },
        {
          model: db.Merchant,
          as: "merchant",
          attributes: ["id", "businessName"],
        },
        // {
        //   model: db.Wallet,
        //   as: "wallet",
        //   attributes: ["id", "goalId", "reward"],
        //   where: merchantId ? { merchantId } : undefined, // Filter by merchantId if needed
        //   required: false,
        // },
      ],
      attributes: [
        "id", "userId", "merchantId", "amount", "totalAmount", "walletId",
        "reward", "goalId", "goalName", "paymentType", "status",
        "transactionId", "orderId", "method", "cardNumber", "createdAt",
      ],
      page: parseInt(page),
      limit: parseInt(limit),
      sort,
      order,
      raw: true,
      nest: true,
    });

    if (!payments || payments.data.length === 0) {
      return { success: false, message: getTranslation(lang, "general.paymentNotFound") };
    }

    // Process payments (Mask/decrypt card details)
    const enhancedPayments = payments.data.map((payment: any) => {
      if (payment.cardNumber) {
        const cardNo = isEncryptedPattern(payment.cardNumber)
          ? decryptCard(payment.cardNumber)
          : payment.cardNumber;
        payment.cardNumber = isValidMaskedCardNumber(cardNo) ? cardNo : maskCardNumber(cardNo);
      }
      return payment;
    });

    return {
      success: true,
      message: getTranslation(lang, "general.success"),
      data: enhancedPayments,
      pagination: payments.pagination,
    };
  } catch (error) {
    console.error("Error while fetching payments:", error);
    return { success: false, message: getTranslation(lang, "general.failure") };
  }
};


export const getPaymentByIdService = async (lang: string, id: number) => {
  if (!id) {
    return { success: false, message: "Payment ID is required" };
  }

  console.log("Fetching payment with ID:", id);

  try {
    const payment: any = await db.Payment.findOne({
      where: { id },
      include: [
        {
          model: db.User,
          as: "user",
          attributes: ["id", "name", "email", "address", "mobileNumber"],
          include: [
            {
              model: db.UserPlan,
              as: "user_plans",
              attributes: ["id", "frequency", "goalId", "plan"], // Fetch `plan` directly
              required: false,
            },
          ],
        },
        {
          model: db.Merchant,
          as: "merchant",
          attributes: ["id", "businessName"],
        },
        {
          model: db.Wallet,
          as: "wallet",
          attributes: ["id", "goalId", "reward"],
          required: false,
        },
      ],
      attributes: [
        "id", "userId", "merchantId", "amount", "totalAmount", "walletId",
        "reward", "goalId", "goalName", "paymentType", "status",
        "transactionId", "orderId", "method", "cardNumber", "createdAt",
      ],
      raw: false,
      nest: true,
    });

    if (!payment) {
      return { success: false, message: getTranslation(lang, "general.paymentNotFound") };
    }

    // Process card details securely
    if (payment.cardNumber) {
      const cardNo = isEncryptedPattern(payment.cardNumber)
        ? decryptCard(payment.cardNumber)
        : payment.cardNumber;
      payment.cardNumber = isValidMaskedCardNumber(cardNo) ? cardNo : maskCardNumber(cardNo);
    }

    let updatedPayment:any ={
      ...payment?.dataValues
    }
    console.log("payment ::::::", payment)
    // Convert `user_plans` array to a single `user_plan` object
    if (Array.isArray(payment.user?.user_plans) && payment.user.user_plans.length > 0) {
      console.log("its array ::::::")
      const userPlan = payment.user.user_plans[0]?.dataValues; // Take the first user plan
      console.log("userPlan :::::::::", userPlan)
      payment.user.userPlan = userPlan;
      updatedPayment = {
        ...updatedPayment,
        user: {
          ...updatedPayment?.user?.dataValues,
          userPlan: {
            ...userPlan
          },
          // merchant: {
          //   ...updatedPayment?.merchant?.dataValues,
          // },
          // wallet: {
          //   ...updatedPayment?.wallet?.dataValues,
          // }
        }
      }
    } else {
      payment.user.user_plan = null; // Set to null if no plan exists
    }
    
    delete payment.user.user_plans; // Remove original array
    delete updatedPayment.user.user_plans; // Remove original array
    
    console.log("updatedPayment :::::::;", updatedPayment)
    return {
      success: true,
      message: getTranslation(lang, "general.success"),
      data: updatedPayment,
    };

  } catch (error) {
    console.error("Error while fetching payment:", error);
    return { success: false, message: getTranslation(lang, "general.failure") };
  }
};
