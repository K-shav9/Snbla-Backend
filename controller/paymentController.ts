import { catchAsyncError } from "../middleware/catchAsyncError";
import constant from "../constant";
import { Request, Response } from "express";
import { getTranslation } from "../utils/translationHelper";
import { getPaymentByIdService, getPaymentsService, updatePaymentService } from "../services/payment.service";
import { initiateEdfaPayment, createEdfaPayment, verifyEdfaPayment, fetchEdfaPaymentStatus, makePaymentWithStaticData, capturePaymentWithBody,  } from "../utils/paymentHandler";
import planService from "../services/plan.service";
import { db } from "../models";
import { createWalletService, generateNewOrderId } from "../services/wallet.service";
import { generateHashForCardDetails } from "../utils/commanHashed";
import { sendNotificationController } from "./fcmController";
import { dynamicExportService } from "../services/common.service";
import { getPaymentMessage } from "../utils/helpers";

// initiate payment
const initiatePayment = catchAsyncError(async (req: Request, res: Response) => {
  const language:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const { lang = language, userId, merchantId } = req.body;

  try {

    console.log("merchant user id :::::::::::", userId)

    let query = {
      userId,
      merchantId
    }

    const userPlan = await planService.getUserPlanService(language, query)

    const userDetails:any = await db?.User?.findByPk(userId)

    const { email, firstName, lastName, address, mobileNumber, city, country, zipCode } = userDetails?.dataValues;
    const {  price=0, isRecurring, merchant, description  } = userPlan?.dataValues?.plan;

    console.log(userDetails?.dataValues, ":::::::::::: userPlan ::::::::::", userPlan?.dataValues);
    const planRecurring = isRecurring ? true : false;
    const orderId:any = await generateNewOrderId(userId, merchantId);
    console.log("orderId :::::::::::",orderId)

    // create wallet with pending status payload
    const walletPayload = {
      userId, 
      balance: 0, 
      method: "card", 
      merchantId: merchantId
    }

    // payment initiate payload
    let paymentPayload:any = {
      action: "SALE",
      order_id: orderId,
      order_amount: price,
      order_currency: language === "en" ? "SAR" : "SAR",
      order_description: description,
      payer_first_name: firstName || 'SNBLA',
      payer_last_name: lastName || "SNBLA",
      payer_city: city || "Riyadh",
      payer_zip: zipCode || "12211",
      payer_country: country || "SA",
      payer_email: email || "NA",
      payer_phone: mobileNumber || "NA",
      payer_ip: "2.91.255.255",
      term_url_3ds: process.env.webSuccessUrl,
      auth: "N",
      recurring_init:  planRecurring ? "Y" : "N",
    }
    console.log("wallet payload :::::::", walletPayload)
    console.log("payment payload :::::::", paymentPayload)

    let createWallet = await createWalletService(language, walletPayload);

    console.log("createWallet ::::", createWallet)

    const payment = await initiateEdfaPayment(paymentPayload);
    console.log("payment ::::::::::", payment)
    res.status(201).json({
      success: constant.msgType.successStatus,
      message: getTranslation(lang, "payment.paymentCreated"),
      data: payment,
    });
  } catch (error: any) {
    console.log("Error ::::::::", error)
    res.status(500).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(lang, "payment.errorOccurred"),
      error: error.message,
    });
  }
});

// make payment with card
const payWithPayment = catchAsyncError(async (req: Request, res: Response) => {
  const language:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const {
    userId,
    merchantId,
    card_number,
    card_cvv2,
    card_exp_month,
    card_exp_year,
    payer_email,
    payer_first_name,
    payer_last_name,
    payer_address,
    payer_phone,
    payer_city,
    payer_country,
    payer_zip,
    order_amount,
    order_description,
    term_url_3ds
  } = req.body;

  try {
    const order_id: any = await generateNewOrderId(userId, merchantId);

    console.log("order id::::::", order_id)
    // Ensure all keys match exactly
    let paymentPayload: any = {
      userId,
      merchantId,
      client_key: process.env.EDFA_PAY_API_KEY || "65e509c7-c359-4ae7-ba61-05b55e1d6c54", // Matches curl client_key
      order_id, // Dynamic order ID
      // hash: "", // Placeholder for hash, to be generated
      order_amount: order_amount || "0.11",
      card_number: card_number || "5123450000000008",
      card_exp_month: card_exp_month || "01",
      card_exp_year: card_exp_year || "2039",
      card_cvv2: card_cvv2 || "100",
      payer_phone: payer_phone || "+966559344333",
      payer_country: payer_country || "SA",
      payer_address: payer_address || "",
      action: "SALE",
      payer_zip: payer_zip || "",
      payer_ip: "176.44.76.100", // Static IP as per provided data
      order_currency: "SAR",
      payer_first_name: payer_first_name || "",
      payer_city: payer_city || "Riyadh",
      auth: "N",
      payer_last_name: payer_last_name || "",
      order_description: order_description || "Test Order",
      payer_email: payer_email || "",
      term_url_3ds: term_url_3ds ?? "http://54.201.160.69:3399/partners-offer#automation-success",
      recurring_init: "N",
      req_token: "N",
      merchant_origin: "http://pay.edfapay.com",
      card_scheme: "VISA",
    };

    // Generate hash based on required parameters
    const password: any = process.env.EDFA_PAY_API_PASSWORD || "fec21a941689a0471e5ce492826ccdb6";
    const hashedValue = generateHashForCardDetails(
      { card_number: paymentPayload.card_number, email: paymentPayload.payer_email },
      password
    )
    paymentPayload.hash = hashedValue;
    console.log("paymentPayload ::::::::::", paymentPayload)
    // Make the payment request
    const payment = await makePaymentWithStaticData(paymentPayload, language, res);
    const code = payment?.success ? 201 : 400
    res.status(code).json({
      success: payment?.success,
      message: payment?.success ? getTranslation(language, "payment.paymentVerified") : payment?.message,
      data: payment?.paymentData,
      ...payment?.data,
    });
  } catch (error: any) {
    console.log("Error ::::::::", error);
    res.status(500).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(language, "payment.errorOccurred"),
      error: error.message,
    });
  }
});

// capure redirect payment with body
const capturePaymentWithBodyData = catchAsyncError(async (req: Request, res: Response) => {
  const language:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const {
    url,
    body
  } = req.body;

  try {

    const payloadData:any = {
      url: url,
      data: body
    }
    // Make the payment request
    const payment = await capturePaymentWithBody(payloadData);

    res.status(201).json({
      success: payment?.success,
      message: getTranslation(language, "payment.paymentCreated"),
      data: payment?.data,
    });
  } catch (error: any) {
    console.log("Error ::::::::", error);
    res.status(500).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(language, "payment.errorOccurred"),
      error: error.message,
    });
  }
});

// get payment status based on orderId and merchantId
const getPaymentStatus = catchAsyncError(async (req: Request, res: Response) => {
  const language = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const { lang = language, orderId, userId, email, transId, merchantId, walletId, cardNumber } = req.body;

  try {
    console.log("merchant user id :::::::::::", orderId)
    const payload = {
      email : email, 
      transId : transId,
      merchantId,
      userId,
      walletId,
      cardNumber
    }

    const payment:any = await fetchEdfaPaymentStatus(payload);
    console.log("payment ::::::::::", payment)
    res.status(201).json({
      success: payment?.success,
      message: getTranslation(lang, "payment.paymentStatus"),
      data: payment?.data,
      paymentData: payment?.paymentData
    });
  } catch (error: any) {
    console.log("Error ::::::::", error)
    res.status(500).json({
      success: false,
      message: getTranslation(lang, "payment.errorOccurred"),
      error: error.message,
    });
  }
});

// initiate mobile payment - TODO ---------------------
const initiateMobilePayment = catchAsyncError(async (req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  // const { lang = language, userId, merchantId } = req.body;

  try {

    console.log("merchant user id :::::::::::")

    // let query = {
    //   userId,
    //   merchantId
    // }

    // const userPlan = await planService.getUserPlanService(language, query)

    // const userDetails:any = await db?.User?.findByPk(userId)

    const { email, firstName, lastName, address, isRecurring, orderId, mobileNumber, city, country, zipCode, price, merchant, description } = req?.body;

    // console.log(userDetails?.dataValues, ":::::::::::: userPlan ::::::::::", userPlan?.dataValues);
    const planRecurring = isRecurring ? true : false;
    // const orderId:any = await generateNewOrderId(userId);
    // console.log("orderId :::::::::::",orderId)

    // // create wallet with pending status payload
    // const walletPayload = {
    //   userId, 
    //   balance: 0, 
    //   method: "card", 
    //   merchantId: merchantId
    // }

    // payment initiate payload
    let paymentPayload:any = {
      action: "SALE",
      order_id: orderId,
      order_amount: price,
      order_currency: lang === "en" ? "SAR" : "SAR",
      order_description: description,
      payer_first_name: firstName || 'SNBLA',
      payer_last_name: lastName || "SNBLA",
      payer_city: city || "Riyadh",
      payer_zip: zipCode || "12211",
      payer_country: country || "SA",
      payer_email: email || "NA",
      payer_phone: mobileNumber || "NA",
      payer_ip: "2.91.255.255",
      term_url_3ds: process.env.webSuccessUrl,
      auth: "N",
      recurring_init:  planRecurring ? "Y" : "N",
    }
    // console.log("wallet payload :::::::", walletPayload)
    console.log("payment payload :::::::", paymentPayload)

    // let createWallet = await createWalletService(language, walletPayload);

    console.log("createWallet ::::")

    const payment = await initiateEdfaPayment(paymentPayload);
    console.log("payment ::::::::::", payment)
    res.status(201).json({
      success: constant.msgType.successStatus,
      message: getTranslation(lang, "payment.paymentCreated"),
      data: payment,
    });
  } catch (error: any) {
    console.log("Error ::::::::", error)
    res.status(500).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(lang, "payment.errorOccurred"),
      error: error.message,
    });
  }
});


// Create a payment
const createPayment = catchAsyncError(async (req: Request, res: Response) => {
  const language = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified
  const { order_amount, order_currency, term_url_3ds, lang = language } = req.body;

  if (!order_amount || !order_currency || !term_url_3ds) {
    return res.status(400).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(lang, "payment.invalidRequest"),
    });
  }

  try {
    const payment = await createEdfaPayment(req.body);
    console.log("payment ::::::::::", payment)
    res.status(201).json({
      success: constant.msgType.successStatus,
      message: getTranslation(lang, "payment.paymentCreated"),
      data: payment,
    });
  } catch (error: any) {
    console.log("Error ::::::::", error)
    res.status(500).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(lang, "payment.errorOccurred"),
      error: error.message,
    });
  }
});

// Get payment by ID
const getPaymentById = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified

  if (!id) {
    return res.status(400).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(lang, "payment.invalidRequest"),
    });
  }

  try {
    const paymentStatus = await verifyEdfaPayment(id);
    res.status(200).json({
      success: constant.msgType.successStatus,
      message: getTranslation(lang, "payment.paymentVerified"),
      data: paymentStatus,
    });
  } catch (error: any) {
    res.status(500).json({
      success: constant.msgType.failedStatus,
      message: getTranslation(lang, "payment.errorOccurred"),
      error: error.message,
    });
  }
});

// update payment
const updatePayment = catchAsyncError(async (req: any, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified

  console.log("req body :::::::::::::", req?.body)
  const userBody = {
    ...req.body,
    ...req.user,
    userId: req?.user?.id
  }
  try {
    const paymentStatus = await updatePaymentService(lang, userBody);
    console.log("paymentStatus ::::::::", paymentStatus)
    //  send notification on payment create //
    if (paymentStatus?.success) {
      const userToken = await db?.UserDeviceInfo?.findOne({
        where: { user_id: req?.user?.id } as any, // Override TypeScript issue
      });
      const userNotifications = await db?.UserNotification?.findOne({
        where: { userId: req?.user?.id } as any, // Override TypeScript issue
      });

      const notificationPayload = () => {
        const status:string = userBody?.status ?? 'SETTLED'
        const message = getPaymentMessage(status, lang);
        console.log("message ::::::::", message, status)
        
        return {
            userLang: lang,
            body: {
                userId: req?.user?.id,
                title: message[`title_${lang}`] || message.title_en,
                title_en: message.title_en,
                title_ar: message.title_ar,
                description_en: message.description_en,
                description_ar: message.description_ar,
                body: message.body,
                tokens: [userToken?.device_id]
            }
        };
    };

    let payloadData:any = notificationPayload();
    let notify: any = (userToken?.device_id && userNotifications?.transactions) ? await sendNotificationController(payloadData, res) : {success: false}
      console.log("notify payment create :::::", notify?.data)
      console.log("notify :::::::", notify)
    }
    res.status(200).json({
      ...paymentStatus,
    });
  } catch (error: any) {
    res.status(500).json({
      error,
    });
  }
});

// update payment
const getPaymentController = catchAsyncError(async (req: Request, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified

    const paymentStatus:any = await getPaymentsService(lang, req.query);
    res.status(200).json({
      success: paymentStatus?.success,
      message: paymentStatus?.message,
      data: paymentStatus?.data,
      pagination: paymentStatus?.pagination,
    });
});

const getPaymentByIdController = catchAsyncError(async (req: any, res: Response) => {
  const lang:any = req.headers["accept-language"] || req.headers["Accept-Language"] || "en"; // Default to English if no language is specified

    const paymentStatus:any = await getPaymentByIdService(lang, req.params.id);
    res.status(200).json({
      success: paymentStatus?.success,
      message: paymentStatus?.message,
      data: paymentStatus?.data,
      pagination: paymentStatus?.pagination,
    });
});


const exportTransactionData = catchAsyncError(async (req: any, res: any) => {
  const {startDate, endDate,sort = "createdAt", order = "DESC", userId, merchantId, isAdmin=false, paymentId, limit=10000, format, attributes, search}:any = req.query;
  let whereSearch: any = {}; // Initialize as an empty object

  if (userId) whereSearch.userId = userId;
  if (merchantId) whereSearch.merchantId = merchantId;
  if (paymentId) whereSearch.paymentId = paymentId;

  const response: any = await dynamicExportService(db?.Payment, {
    startDate,
    endDate,
    limit,
    attributes,
    whereSearch,
    // exclude: ["isFirstTransaction", "isRecurring", "remainingTerms"],
    format: format || "json",
    merchantAlias: "merchant", // Default alias for Wallets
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

export {
  initiatePayment,
  payWithPayment,
  capturePaymentWithBodyData,
  initiateMobilePayment,
  createPayment,
  getPaymentById,
  updatePayment,
  getPaymentController,
  getPaymentStatus,
  exportTransactionData,
  getPaymentByIdController
};