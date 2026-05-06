import {
    createFAQ,
    deleteFAQ,
    getAllFAQs,
    getFAQById,
    updateFAQ
} from "../controller/faqController"; // Import FAQ controller functions

import { Router } from "express";

const faqRouter = Router();

faqRouter.post("/add-faq", createFAQ);
faqRouter.get("/get-all-faqs", getAllFAQs);
faqRouter.get("/faq/:faqId", getFAQById);
faqRouter.put("/faq/:faqId", updateFAQ);
faqRouter.delete("/faq/:faqId", deleteFAQ);

export default faqRouter;
