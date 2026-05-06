import express from "express";
import {
  addPackage,
  updatePackage,
  deletePackage,
  getPackages,
  getPackageById,
  getMerchantPackagesById
} from "../controller/packageController";
import { jwtAuthMiddleware } from "../middleware/jwtAuth";
import { upload } from "../middleware/multer";

const packageRouter = express.Router();

// Add a package (with file uploads for promoPicture and demoVideo)
packageRouter.post(
  "/packages",
  upload.single('icon'),
  jwtAuthMiddleware(["all"]),
  addPackage
);

// Update a package by ID
packageRouter.put(
  "/packages/:id",
  upload.single('icon'),
  jwtAuthMiddleware(["merchant", "admin"]),
  updatePackage
);

// Delete a package by ID
packageRouter.delete(
  "/packages/:id",
  jwtAuthMiddleware(["merchant", "admin"]),
  deletePackage
);

// Get all packages
packageRouter.get("/packages", getPackages);

// Get a package by ID
packageRouter.get("/packages/:id", jwtAuthMiddleware(["all"]), getPackageById);

// Get packages by merchant ID
packageRouter.get("/merchant-package/:merchantId", getMerchantPackagesById);


export default packageRouter;
