import { createInquiry, deleteInquiry, getAllInquiries, getInquiryById, subscribeController, updateInquiry } from "../controller/businessInquiryController";
import { Router } from "express";

const landingPageRouter = Router();

landingPageRouter.post("/business-inquiry", createInquiry);
landingPageRouter.post("/subscribe", subscribeController);
landingPageRouter.get("/business-inquiry", getAllInquiries);
landingPageRouter.get("/business-inquiry/:inquiryId", getInquiryById);
landingPageRouter.put("/business-inquiry/:inquiryId", updateInquiry);
landingPageRouter.delete("/business-inquiry/:inquiryId", deleteInquiry);

export default landingPageRouter;
