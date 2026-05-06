import { getTranslation } from "../utils/translationHelper";
import { catchAsyncError } from "../middleware/catchAsyncError";
import planService from "../services/plan.service";

export const addPlan = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English

  const plan:any = await planService.createPlanService(lang, req);

  return res.status(201).json({
    success: true,
    message: getTranslation(lang, "plan.created"),
    ...plan,
  });
});

export const updatePlan = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { id } = req.params;
  const reqBody = {
    ...req.body,
    ...req.files,
    ...req.user
  }
  const plan = await planService.updatePlanService(lang, id, reqBody);

  return res.status(200).json({
    ...plan,
  });
});

export const deletePlan = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { id } = req.params;
  await planService.deletePlanService(id);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "plan.deleted"),
  });
});

export const getPlans = catchAsyncError(async (req: any, res: any) => {
  let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
    lang = 'en';
  }
    const { data, pagination } = await planService.getPlansService(req.query);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "plan.getAll"),
    pagination,
    data,
  });
});

export const getPlanById = catchAsyncError(async (req: any, res: any) => {
  let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
    lang = 'en';
  }
    const { id } = req.params;
  const plan = await planService.getPlanByIdService(id);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "plan.getById"),
    data: { plan },
  });
});

export const getMerchantPlanById = catchAsyncError(async (req: any, res: any) => {
  let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
    lang = 'en';
  }
  
  const { merchantId } = req.params;
  const plan = await planService.getPlanByMerchantIdService(merchantId);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "general.success"),
    data: plan,
  });
});

export const getUserPlan = catchAsyncError(async (req: any, res: any) => {
  let lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === 'en-US,en;q=0.9,pa;q=0.8') {
    lang = 'en';
  }  const plan = await planService.getUserPlanService(lang, req.params);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "plan.updated"),
    plan,
  });
});

export const updateUserPlan = catchAsyncError(async (req: any, res: any) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { id } = req.params;
  let planData = {
    id: id,
    userId: req.user.id
  }
  const plan = await planService.updateUserPlanService(lang, req.body, planData,);

  return res.status(200).json({
    ...plan,
  });
});
