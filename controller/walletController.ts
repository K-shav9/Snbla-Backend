import { catchAsyncError } from "../middleware/catchAsyncError";
import constant from "../constant";
import { Request, response, Response } from "express";
import { addVoucherService, createOrderIdService, createWalletService, deleteWalletService, getCompletedGoalsWalletsService, getTransactionsByWalletsService, getUserFinancialSummaryService, getWalletsForMerchantService, getWalletsForUserService, getWalletsService, initiateUserWalletService, redeemWalletService, updateUserWalletService, updateWalletService } from "../services/wallet.service";
import { getSignedUrl } from "../utils/s3Upload";
import { db } from "../models";
import { WalletUpdateNotification } from "../services/notificationService";
import { dynamicExportService } from "../services/common.service";
import { Op } from "sequelize";


const createWallet = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const wallet = await createWalletService(lang, req.body);
    res.status(constant.msgCode.successCode).json({
        ...wallet
    });
});

const generateOrderId = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const orderId = await createOrderIdService(lang, req.body);
    res.status(constant.msgCode.successCode).json({
        ...orderId
    });
});

const redeemWalletData = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const userBody:any = {
      ...req.user,
      ...req?.body
    }
    const redeemWallet = await redeemWalletService(lang, userBody);
    res.status(constant.msgCode.successCode).json({
        ...redeemWallet
    });
});

const updateWallet = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const walletId:any = req.query.params;
    const wallet = await updateWalletService(lang, walletId, req.body);
    res.status(constant.msgCode.successCode).json({
        wallet
    });
});

const updateUserWallet = catchAsyncError(async (req: any, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const userBody:any = {
      ...req.user,
      ...req.body
    }
    console.log("userBody::::::",userBody.id)
    const wallet:any = await updateUserWalletService(lang, userBody);

  if (wallet?.success) {
    const userId = userBody?.id;
    const merchantId=userBody?.merchantId;
    const notifyPayload:any = {
      userId,
      merchantId,
      isWalletCmpleted: wallet?.data?.isGoalCompleted
    }
    await WalletUpdateNotification(notifyPayload, lang, res);
  }

   
    res.status(constant.msgCode.successCode).json({
        ...wallet
    });
});

const deleteWallet = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const walletId:any = req.query.params
    const wallet = await deleteWalletService(lang, walletId);
    res.status(constant.msgCode.successCode).json({
        wallet
    });
});

const getUserWalletById = catchAsyncError(async (req: any, res: Response) => {
    const userId = req.user.id
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const wallet = await getWalletsForUserService(lang, userId);
    res.status(constant.msgCode.successCode).json({
        wallet
    });
});

const getMerchantWalletById = catchAsyncError(async (req: any, res: Response) => {
    const userId = req.user.id
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const wallet = await getWalletsForMerchantService(lang, userId);
    res.status(constant.msgCode.successCode).json({
        wallet
    });
});

const getUserFinancialSummaryController = catchAsyncError(async (req: any, res: Response) => {
    const userId = req.user.id
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const wallet = await getUserFinancialSummaryService(lang, userId);
    // const walletData:any = wallet?.data?.activeWallets;
    // const updatedWalletData = walletData && await Promise.all(walletData?.map(async (wallet: any) => {
    //     if (wallet?.merchants) {
    //       wallet = {
    //         ...wallet,
    //         merchants: {
    //           ...wallet.merchants, // spread existing merchant data
    //           brandLogo: wallet?.merchants?.brandLogo ? await getSignedUrl(wallet?.merchants?.brandLogo) : wallet?.merchants?.brandLogo,
    //           offer: {
    //               ...wallet?.merchants?.plan, // spread existing merchant data
    //               goalName: wallet?.plan?.[0]?.dataValues?.plan?.goalName,
    //               coverImage: wallet?.merchants?.plan?.promoPicture ? await getSignedUrl(wallet?.merchants?.plan?.promoPicture) : wallet?.merchants?.plan?.promoPicture,
    //             }
    //         },
    //       };
    //     }

    //     delete wallet?.merchants?.plan
    //     delete wallet?.plan
    //     return wallet;
    //   }));

      // const paymentData:any = wallet?.data?.recentTransactions;

      // const respData = {
      //   ...wallet,
      //   data: {
      //       ...wallet?.data,
      //       activeWallets: walletData,
      //       recentTransactions: paymentData
      //   }
      // }
  
    res.status(constant.msgCode.successCode).json({
        ...wallet
    });
});


const getGoalCompletedWallet = catchAsyncError(async (req: Request, res: Response) => {
    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }    
    
    const { data, pagination, success, message } :any = await getCompletedGoalsWalletsService(lang, req.query);
    const updatedData = data && await Promise.all(data?.map(async (wallet: any) => {
      const goalData:any = await db?.Package?.findByPk(Number(wallet?.goalId));
      const userPlan:any = await db?.UserPlan?.findOne({ where: { userId: wallet?.userId, merchantId: wallet?.merchantId}});
        if (wallet?.merchants) {
          wallet = {
            ...wallet,
            title: userPlan?.plan?.goalName ?? wallet?.goalName,
            description: wallet?.merchants?.businessName,
            icon: goalData?.icon ? await getSignedUrl(goalData?.icon) : ""
            // merchants: {
            //   ...wallet.merchants, // spread existing merchant data
            //   brandLogo: wallet?.merchants?.brandLogo ? await getSignedUrl(wallet?.merchants?.brandLogo) : wallet?.merchants?.brandLogo,
            //   offer: {
            //       ...wallet?.merchants?.plan, // spread existing merchant data
            //       goalName: wallet?.plan?.[0]?.dataValues?.plan?.goalName,
            //       coverImage: wallet?.merchants?.plan?.promoPicture ? await getSignedUrl(wallet?.merchants?.plan?.promoPicture) : wallet?.merchants?.plan?.promoPicture,
            //     }
            // },
          };
        }

        delete wallet?.merchants?.plan
        delete wallet?.payments
        delete wallet?.plan
        return wallet;
      }));
   
    return res.status(200).json({
        success: success,
        message: message,
        pagination,
        data: data?.length > 0 ? updatedData : [],
      });
});


const exportWalletData = catchAsyncError(async (req: any, res: any) => {
  const {startDate, endDate,sort = "createdAt", order = "DESC", userId, merchantId, isAdmin=false, walletId, isGoalCompleted, limit, format, attributes, search}:any = req.query;
  let whereSearch: any = {}; // Initialize as an empty object
  if (search) {
    whereSearch[Op.or] = [ // No need for optional chaining (Op?.or)
      { goalName: { [Op.iLike]: `%${search}%` } },
      { method: { [Op.iLike]: `%${search}%` } },
      { status: { [Op.iLike]: `%${search}%` } },
      { "$user.name$": { [Op.iLike]: `%${search}%` } }, // Search in user name
      { "$merchants.businessName$": { [Op.iLike]: `%${search}%` } }, // Search in merchant business name
    ];
  }

  if (userId) whereSearch.userId = userId;
  if (merchantId) whereSearch.merchantId = merchantId;
  if (walletId) whereSearch.walletId = walletId;
  if (isGoalCompleted) whereSearch.isGoalCompleted = isGoalCompleted;

  const response: any = await dynamicExportService(db?.Wallet, {
    startDate,
    endDate,
    limit: limit || 10000,
    attributes,
    whereSearch,
    exclude: ["isFirstTransaction", "isRecurring", "remainingTerms"],
    format: format || "json",
    merchantAlias: "merchants", // Default alias for Wallets
  });

  if (!response.success) {
    return res.status(500).json(response);
  }

  if (response.format === "csv") {
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="export-${Date.now()}.csv"`);
    res.write(response.csvData);
    return res.end();
  }

  return res.json(response);

})


const getUsersWallet = catchAsyncError(async (req: any, res: Response) => {
    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }    

    const voucherAllowedRoles = [1,2]
    const walletQuery:any = {
      ...req.query,
      isAdmin: voucherAllowedRoles?.includes(req?.user.roleId) || false
    }

    const { data, pagination, success, message } :any = await getWalletsService(lang, walletQuery);
    // const updatedData = data && await Promise.all(data?.map(async (wallet: any) => {
    //     if (wallet?.merchants) {
    //       const goalName:any = wallet?.goalName;
    //       wallet = {
    //         ...wallet,
    //         merchants: {
    //           ...wallet.merchants, // spread existing merchant data
    //           brandLogo: wallet?.merchants?.brandLogo ? await getSignedUrl(wallet?.merchants?.brandLogo) : wallet?.merchants?.brandLogo,
    //           offer: {
    //               // ...wallet?.merchants?.plan, // spread existing merchant data
    //               id: wallet?.merchants?.plan?.id,
    //               offerEarning: wallet?.merchants?.plan?.offerEarning,
    //               goalName: goalName,
    //               coverImage: wallet?.merchants?.plan?.promoPicture ? await getSignedUrl(wallet?.merchants?.plan?.promoPicture) : wallet?.merchants?.plan?.promoPicture,
    //             }
    //         },
    //       };
    //     }

    //     delete wallet?.merchants?.plan
    //     delete wallet?.plan
    //     return wallet;
    //   }));
   
    return res.status(200).json({
        success: success,
        message: message,
        pagination,
        data: data?.length > 0 ? data : [],
      });
});

const getWalletTransactions = catchAsyncError(async (req: Request, res: Response) => {
    let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
    if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
        lang = 'en';
    }    
    
    const { data, pagination, success, message } :any = await getTransactionsByWalletsService(lang, req.query);
    const updatedData = data && await Promise.all(data?.map(async (wallet: any) => {
        if (wallet?.merchants) {
          wallet = {
            ...wallet,
            merchants: {
              ...wallet.merchants, // spread existing merchant data
              brandLogo: wallet?.merchants?.brandLogo ? await getSignedUrl(wallet?.merchants?.brandLogo) : wallet?.merchants?.brandLogo,
              offer: {
                  ...wallet?.merchants?.plan, // spread existing merchant data
                  goalName: wallet?.plan?.[0]?.dataValues?.plan?.goalName,
                  coverImage: wallet?.merchants?.plan?.promoPicture ? await getSignedUrl(wallet?.merchants?.plan?.promoPicture) : wallet?.merchants?.plan?.promoPicture,
                }
            },
          };
        }

        delete wallet?.merchants?.plan
        delete wallet?.plan
        return wallet;
      }));
   
    return res.status(200).json({
        success: success,
        message: message,
        pagination,
        data: data?.length > 0 ? updatedData : [],
      });
});

const initiateUsersWallet = catchAsyncError(async (req: Request, res: Response) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const wallet = await initiateUserWalletService(lang, req.body);
    res.status(constant.msgCode.successCode).json({
        ...wallet,
    });
});

const addVoucher=catchAsyncError(async(req:Request,res:Response)=>{
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { walletId, voucherCode, merchantId } = req.body;
  console.log("REQ::::",req.body)
  const voucher=await addVoucherService(lang,{walletId, merchantId, voucherCode});
  console.log("voucher::::::",voucher)
   if (voucher.success) {
    return res.status(200).json({
      success: true,
      message: voucher.message,
      data: voucher.data || {},
    });
  } else {
    return res.status(400).json({
      success: false,
      message: voucher.message,
    });
  }
})

export {
    createWallet,
    updateWallet,
    updateUserWallet,
    deleteWallet,
    getUserWalletById,
    exportWalletData,
    getMerchantWalletById,
    getUsersWallet,
    getGoalCompletedWallet,
    getWalletTransactions,
    getUserFinancialSummaryController,
    initiateUsersWallet,
    generateOrderId,
    redeemWalletData,
    addVoucher
};
