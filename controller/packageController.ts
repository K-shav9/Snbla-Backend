import { getTranslation } from "../utils/translationHelper";
import { catchAsyncError } from "../middleware/catchAsyncError";
import packageService from "../services/package.service";

export const addPackage = catchAsyncError(async (req: any, res: any) => {
  const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English

  // Pass req as parameter to handle file (icon) upload in the service
  const pkg: any = await packageService.createPackageService(lang, req.body, req);

  return res.status(201).json({
    ...pkg,
  });
});

export const updatePackage = catchAsyncError(async (req: any, res: any) => {
  const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { id } = req.params;

  // Pass req as parameter to handle file (icon) upload in the service
  const pkg = await packageService.updatePackageService(id, req.body, req);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "package.packageUpdated"),
    data: pkg,
  });
});

export const deletePackage = catchAsyncError(async (req: any, res: any) => {
  const lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  const { id } = req.params;
  await packageService.deletePackageService(id);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "package.packageDeleted"),
  });
});

export const getPackages = catchAsyncError(async (req: any, res: any) => {
  let lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === "en-US,en;q=0.9,pa;q=0.8") {
    lang = "en";
  }
  const { data, pagination } = await packageService.getPackagesService(req.query);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "package.getAll"),
    pagination,
    data,
  });
});

export const getPackageById = catchAsyncError(async (req: any, res: any) => {
  let lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === "en-US,en;q=0.9,pa;q=0.8") {
    lang = "en";
  }
  const { id } = req.params;
  const pkg = await packageService.getPackageByIdService(id);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "package.getById"),
    data: { pkg },
  });
});

export const getMerchantPackagesById = catchAsyncError(async (req: any, res: any) => {
  let lang: any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en";
  if (lang === "en-US,en;q=0.9,pa;q=0.8") {
    lang = "en";
  }

  const { merchantId } = req.params;
  const { userId } = req?.query;
  const ids = {
    merchantId,
    userId: userId ?? req?.user?.id
  }
  // const sortBy = {
  //   field: sort,
  //   order
  // }
  console.log("ids ::::::::::::", ids)

  const packages = await packageService.getPackageByMerchantIdService(ids, req?.query);

  return res.status(200).json({
    success: true,
    message: getTranslation(lang, "general.success"),
    data: packages,
  });
});
