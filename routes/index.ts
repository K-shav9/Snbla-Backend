import express, { Router } from "express";
import userRouter from "./userRoutes";
import authRouter from "./authRoutes";
import roleRouter from "./roleRoutes";
import paymentRouter from "./paymentRoutes";
import adminRouter from "./adminRoutes";
import planRouter from "./planRoutes";
import walletRouter from "./walletRoutes";
import notificationRouter from "./notificationRoutes";
import packageRouter from "./packageRoutes";
import landingPageRouter from "./landingPageRoutes";
import faqRouter from "./faqRoutes";
import settingRoutes from "./settingRoutes";
import applePayRouter from "./applePayRoutes";


// Define an interface for route objects
interface Route {
  path: string;
  route: Router;
}

const allRoutes = express.Router();

// Define default routes with their respective paths and routers
const defaultRoutes: Route[] = [
  {
    path: "/auth",
    route: authRouter,
  },
  {
    path: "/role",
    route: roleRouter,
  },
  {
    path: "/user",
    route: userRouter,
  },
  {
    path: "/payment",
    route: paymentRouter,
  },
  {
    path: "/admin",
    route: adminRouter,
  },
  {
    path: "/plan",
    route: planRouter,
  },
  {
    path: "/package",
    route: packageRouter,
  },
  {
    path: "/wallet",
    route: walletRouter,
  },
  {
    path: "/notification",
    route: notificationRouter,
  },
  {
    path: "/snbla",
    route: landingPageRouter,
  },
  {
    path: "/faq",
    route: faqRouter,
  },
  {
    path:"/setting",
    route:settingRoutes
  },
  {
    path:"/apple",
    route: applePayRouter
  }
];

// Loop through the routes and use them with the main router
defaultRoutes.forEach((route) => {
  allRoutes.use(route.path, route.route);
});

export default allRoutes;
