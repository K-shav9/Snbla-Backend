import { getTranslation } from "../utils/translationHelper";
import { db } from "../config/database";
import { dynamicQueryService } from "./common.service";
import { getSignedUrl, uploadSVG, uploadToS3 } from "../utils/s3Upload";
import { Op } from "sequelize";

// Update Package Service
const updatePackageService = async (packageId: number, updates: any, req: any) => {
  const { title, totalAmount, offerPercentage, recurringOff, category, isRecurring, recurringPaymentDate } = updates;
  let icon = null;

  // If a new file is uploaded, assign the icon from req.file
  if (req.file) {
    // let uploadIcon =  req.file?.originalname && await uploadToS3(req.file);
    let uploadSvgIcon = req.file?.originalname && await uploadSVG(req.file);
    console.log("uploadSvgIcon ::::::", uploadSvgIcon)
    icon = uploadSvgIcon?.Key;
  }

  // Find the package by its primary key
  const pkg: any = await db?.Package?.findByPk(packageId);
  if (!pkg) throw new Error("Package not found");

  // Update fields if provided in the updates object
  if (title) pkg.title = title;
  if (totalAmount) pkg.totalAmount = totalAmount;
  if (offerPercentage) pkg.offerPercentage = offerPercentage;
  // if (saveOnEveryDepo) pkg.saveOnEveryDepo = saveOnEveryDepo;
  if (recurringOff) pkg.recurringOff = recurringOff;
  if (icon) pkg.icon = icon;
  if (category) pkg.category = category;
  if (isRecurring) pkg.isRecurring = isRecurring;
  if (recurringPaymentDate) pkg.recurringPaymentDate = recurringPaymentDate;

  // Save the updated package to the database
  const updatedPackage = await pkg.save();

  return updatedPackage;
};

// Delete Package Service
const deletePackageService = async (packageId: number) => {
  // Find the package by its primary key
  const pkg = await db?.Package?.findByPk(packageId);
  if (!pkg) throw new Error("Package not found");

  // Delete the package record
  await pkg.destroy();

  return { message: "Package deleted successfully" };
};

// Get Packages Service
const getPackagesService = async (query: any) => {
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
      "title",
      "totalAmount",
      "offerPercentage",
      "saveOnEveryDepo",
      "recurringOff",
      "icon", // Include the new 'icon' field
      "category", // Include the new 'category' field
      "isRecurring",
      "recurringPaymentDate"
    ], // Updated attributes for Package model
    page: parseInt(page),
    limit: parseInt(limit),
    sort, // Default sort by creation date
    order, // Default order descending
  };

  try {
    const packages: any = await dynamicQueryService(db.Package, pipeline);

    if (!packages || packages?.length === 0) {
      return { success: false, message: "No packages found" };
    }

    return packages;
  } catch (error: any) {
    console.error("Error fetching packages:", error);
    return { success: false, message: "Failed to fetch packages" };
  }
};

// Get Package by Merchant ID Service
const getPackageByMerchantIdService = async (ids: any, query: any) => {
  const { userId, merchantId } = ids;
  const { page, pageSize, sort, order } = query;

  const sortField = sort || "createdAt";
  const sortOrder = order === "desc" ? "DESC" : "ASC";

  // Fetch packages where merchantId is present, but userId is NULL
  const merchantOnlyPackages = await db?.Package?.findAll({
    where: {
      merchantId: merchantId ? merchantId : { [Op.ne]: null },
      userId: null,
    },
    include: [
      {
        model: db?.Merchant,
        as: "merchant",
        attributes: ["id", "businessName", "description", "website"],
      },
    ],
    order: [[sortField, sortOrder]],
  });

  // Fetch packages where both merchantId and userId are present
  const merchantAndUserPackages = await db?.Package?.findAll({
    where: {
      merchantId: merchantId ? merchantId : { [Op.ne]: null },
      userId: userId ? userId : { [Op.ne]: null },
    },
    include: [
      {
        model: db?.Merchant,
        as: "merchant",
        attributes: ["id", "businessName", "description", "website"],
      },
    ],
  });

  // Add S3 URL to icon field without modifying any other functionality
  merchantOnlyPackages?.forEach(async (pkg: any) => {
    if (pkg.icon) {
      pkg.icon = pkg?.icon && await getSignedUrl(pkg.icon);
    }
  });

  merchantAndUserPackages?.forEach(async (pkg: any) => {
    if (pkg.icon) {
      pkg.icon = pkg?.icon && await getSignedUrl(pkg.icon);
    }
  });

  return {
    merchantGoal: merchantOnlyPackages?.length ? merchantOnlyPackages : [],
    customGoal: merchantAndUserPackages?.length ? merchantAndUserPackages : []
  };
};



// Get Package by ID Service
const getPackageByIdService = async (packageId: number) => {
  // Fetch the package with its associated merchant details
  const pkg = await db?.Package?.findByPk(packageId, {
    include: [
      {
        model: db?.Merchant,
        as: "merchant",
        attributes: ["id", "businessName", "description", "website"], // Include relevant fields
      },
    ],
  });

  if (!pkg) throw new Error("Package not found");

  return pkg;
};

// Create Package Service
const createPackageService = async (lang: string, packageData: any, req: any) => {
  const {
    title,
    totalAmount,
    offerPercentage,
    recurringOff,
    merchantId,
    userId,
    category,
    isRecurring,
    recurringPaymentDate,
    isCustom
  } = packageData || {};

  console.log("packageData :::::::", packageData)

  // Ensure the required fields are present
  if (!title || !totalAmount) {
    throw new Error(
      "Missing required package fields: title, totalAmount, and saveOnEveryDepo are required."
    );
  }
  let merchId = merchantId

  // Ensure the merchant exists
  const merchant = await db?.Merchant?.findByPk(merchId);
  if (!merchant) {
    throw new Error("Merchant not found");
  }

  // Check if a package with the same title already exists for this merchant
  let existingPackage: any;
  if (isCustom) {
    existingPackage = await db?.Package?.findOne({
      where: {
        merchantId: merchId,
        userId: userId
      },
    });
  } else {
    existingPackage = await db?.Package?.findOne({
      where: {
        merchantId: merchId,
      },
    });
  }

  // if (existingPackage) {
  //   // Update the existing package
  //   await existingPackage.update({
  //     title,
  //     totalAmount,
  //     offerPercentage,
  //     recurringOff,
  //     category,
  //     isRecurring,
  //     recurringPaymentDate
  //   });

  //   return {
  //     success: true,
  //     message: getTranslation(lang, "package.packageUpdated"),
  //     data: existingPackage,
  //   };
  // }

  // Get icon from the uploaded file
  let iconPath: any;
  if (req.file) {
    iconPath = req.file?.originalname && await uploadToS3(req.file)
  }

  // Create a new package
  const pkg = await db?.Package?.create({
    title,
    totalAmount,
    offerPercentage,
    recurringOff,
    merchantId,
    userId,
    icon: req.file ? iconPath?.Key : "", // Store icon URL or path
    category, // Store the category
    isRecurring,
    recurringPaymentDate
  });

  return {
    success: true,
    message: getTranslation(lang, "package.packageCreated"),
    data: pkg,
  };
};

const getUserPackageService = async (lang: string, packageData: any) => {
  const { userId, merchantId } = packageData;
  let payload: any = {};

  if (userId) payload.userId = userId;
  if (merchantId) payload.merchantId = merchantId;

  // Check if a UserPackage already exists for the given userId and package
  const userPackage: any = await db?.UserPackage?.findOne({
    where: payload,
  });

  return userPackage;
};

export default {
  updatePackageService,
  deletePackageService,
  getPackagesService,
  getPackageByIdService,
  getPackageByMerchantIdService,
  createPackageService,
  getUserPackageService,
};
