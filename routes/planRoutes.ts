import express from "express";
import {
  addPlan,
  updatePlan,
  deletePlan,
  getPlans,
  getPlanById,
  updateUserPlan,
  getUserPlan,
  getMerchantPlanById,
} from "../controller/planController";
import { jwtAuthMiddleware } from "../middleware/jwtAuth";
import { upload } from "../middleware/multer";

const planRouter = express.Router();

planRouter.post("/plans", upload.fields([
    { name: "promoPicture", maxCount: 1 }, // For the promotional picture field
    { name: "demoVideo", maxCount: 1 },    // For the demo video field
    { name: "thumbNail", maxCount: 1 } // video thumbnail image
  ]), jwtAuthMiddleware(['merchant', 'admin']), addPlan);
planRouter.put("/plans/:id", upload.fields([
  { name: "promoPicture", maxCount: 1 }, // For the promotional picture field
  { name: "demoVideo", maxCount: 1 },    // For the demo video field
  { name: "thumbNail", maxCount: 1 } // video thumbnail image
]), jwtAuthMiddleware(['merchant', 'admin']), updatePlan);
planRouter.delete("/plans/:id", jwtAuthMiddleware(['merchant', 'admin']), deletePlan);
planRouter.get("/plans", jwtAuthMiddleware(['all']), getPlans);
planRouter.get("/plans/:id", jwtAuthMiddleware(['all']), getPlanById);
planRouter.get("/merchant-plan/:merchantId", getMerchantPlanById);
planRouter.get("/plans", jwtAuthMiddleware(['all']), getUserPlan);
planRouter.patch("/update", jwtAuthMiddleware(['all']), updateUserPlan); // update user plan 

export default planRouter;
