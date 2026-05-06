import { getTranslation } from '../utils/translationHelper';
import { catchAsyncError } from '../middleware/catchAsyncError';
import adminService, { getMerchantTransactionsService, manageMerchantAdminPaymentDataService, manageMerchantPaymentDataService } from '../services/admin.service';
import { getActiveUsersDetails, getAdminDashboardStatsData } from '../services/dashboard.service';

export const requestMerchantController = catchAsyncError(async (req: any, res: any) => {
    const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
    const user = await adminService.addRequestMerchant(lang, req.body);

    return res.status(201).json({
      success: user.success,
      message: user.message,
      data: user,
    });
});

export const updateMerchantController = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const { id } = req.params;
  const businessLogo = req?.files;
  const user = await adminService.updateRequestMerchant(lang, id, req.body, businessLogo);
  let userDetails = JSON.parse(JSON.stringify(user))
  delete userDetails.password;
  return res.status(201).json({
    ...userDetails,
  });
});

export const createMerchantController = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const user = await adminService.createUserAndMerchant(lang, req.body, req.files);
  let userDetails = user && JSON.parse(JSON.stringify(user))
  delete userDetails.password;
  return res.status(201).json({
    ...userDetails,
  });
});

export const updateMerchantKeyController = catchAsyncError(async (req: any, res: any) => {
  let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
    lang = 'en';
  }
  const { id } = req.user;
  const user = await adminService.updateMerchantKeys(lang, id, req.body);
  let userDetails = JSON.parse(JSON.stringify(user))
  delete userDetails.password;
  return res.status(201).json({
    // success: true,
    // message: getTranslation(lang, "merchant.key_generated"),
    ...userDetails,
  });
});

export const validateMerchantKeyController = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const user = await adminService.validateMerchantKeys(lang, req.body);
  let userDetails = JSON.parse(JSON.stringify(user))
  delete userDetails.password;
  return res.status(201).json({
    // success: true,
    // message: getTranslation(lang, "merchant.key_generated"),
    ...userDetails,
  });
});


//  **** get dashboard stats **************** //
export const getDashBoardStats = catchAsyncError(async (req: any, res: any) => {
  let userData = req?.user;
  if(userData?.roleId) {
    const dashboardData = await getAdminDashboardStatsData(userData);
    return res.status(200).json({
      message: "Success",
      ...dashboardData,
    });
  } return res.status(200).json({
    success: false,
    message: "Success",
    data: {},
  });
});
//  **** manage merchant payment **************** //
export const manageMerchantPaymentController = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  let userData = {
    ...req?.user,
    ...req?.body
  };
  if(userData?.roleId) {
    const merchantPaymentData:any = await manageMerchantPaymentDataService(lang, userData);
    return res.status(200).json({
      message: "Success",
      ...merchantPaymentData,
    });
  }
});
//  **** manage merchant payment from admin side **************** //
export const manageMerchantAdminPaymentController = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  let userData = {
    ...req?.user,
    ...req?.body
  };
  if(userData?.roleId) {
    const merchantPaymentData:any = await manageMerchantAdminPaymentDataService(lang, userData);
    return res.status(200).json({
      message: "Success",
      ...merchantPaymentData,
    });
  }
});
// *** get the merchant payment *********** //
export const getMerchantPaymentController = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  let userData = {
    ...req?.user,
    ...req?.query
  };
  if(userData?.roleId) {
    const merchantPaymentData:any = await getMerchantTransactionsService(lang, userData);
    return res.status(200).json({
      message: "Success",
      ...merchantPaymentData,
    });
  }
});

//  **** get dashboard stats **************** //
export const getDashBoardActiveUsers = catchAsyncError(async (req: any, res: any) => {
    const userData = {
      roleId: 3
    }
    const dashboardData = await getActiveUsersDetails(userData);
    return res.status(200).json({
      message: "Success",
      ...dashboardData,
    });
});
