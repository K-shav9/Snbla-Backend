// Function to initiate payment
import axios from "axios";
import FormData from "form-data";
import {
  generatePaymentHash,
  orderStatusHash,
} from "./commanHashed";
import { getPaymentsService, updatePaymentService } from "../services/payment.service";
import QueryString from "qs";
import { decryptCard, encryptCard, isEncryptedPattern, maskCardNumber } from "./helpers";
import { db } from "../models";
import { sendNotificationController } from "../controller/fcmController";

// Initialize the Axios client
const client = axios.create({
  baseURL: process.env.EDFA_PAY_BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.EDFA_PAY_API_KEY}`,
    "Content-Type": `multipart/form-data`,
    Accept: "*/*",
  },
});

export const initiateEdfaPayment = async (data: any) => {
  try {
    // Extract dynamic parameters from the request
    const {
      action,
      order_id,
      order_amount,
      order_currency,
      order_description,
      payer_first_name,
      payer_last_name,
      payer_city,
      payer_zip,
      payer_email,
      payer_phone,
      payer_country,
      payer_ip,
      term_url_3ds,
      auth,
      recurring_init,
    } = data;

    // Prepare the params object
    const params = {
      action: action ?? "SALE", // Static action value
      edfa_merchant_id: process.env.EDFA_PAY_API_KEY, // Use the API key from environment variables
      order_id: order_id, // Use order_id from destructured data
      order_amount: (+order_amount)?.toFixed(2), // Ensure amount is formatted to two decimal places
      order_currency: order_currency, // Use order_currency from destructured data
      order_description: order_description, // Use order_description from destructured data
      payer_first_name: payer_first_name, // Use payer_first_name from destructured data
      payer_last_name: payer_last_name, // Use payer_last_name from destructured data
      payer_city: payer_city, // Use payer_city from destructured data
      payer_country: payer_country ?? "SA",
      req_token: "N",
      payer_zip: payer_zip, // Use payer_zip from destructured data
      payer_email: payer_email, // Use payer_email from destructured data
      payer_phone: payer_phone, // Use payer_phone from destructured data
      payer_ip: payer_ip, // Use payer_ip from destructured data
      term_url_3ds: term_url_3ds, // Use term_url_3ds from destructured data
      auth: auth, // Use auth from destructured data (if dynamic)
      recurring_init: recurring_init, // Use recurring_init from destructured data (if dynamic)
    };

    // Generate the hash
    const merchantPass = process.env.EDFA_PAY_API_PASSWORD; // Replace with your actual merchant password
    const hash = generatePaymentHash(params, merchantPass);

    // Create FormData with the correct hash
    const payloadData = new FormData();
    Object.entries(params).forEach(([key, value]) => {
      payloadData.append(key, value);
    });
    payloadData.append("hash", hash);

    // Make the API call
    let config = {
      method: "post",
      maxBodyLength: Infinity,
      url: "https://api.edfapay.com/payment/initiate",
      headers: {
        ...payloadData.getHeaders(),
      },
      data: payloadData,
    };

    let response = await axios
      .request(config)
      .then((response) => {
        console.log("Response:::::::::::::::::", response.data);
        return response;
      })
      .catch((error) => {
        console.error(
          "Error:",
          error.response ? error.response.data : error.message
        );
        throw new Error(
          error.response?.data?.message || "Failed to initiate payment"
        );
      });

    return response?.data;
  } catch (error: any) {
    console.log("error :::::EDFA:::", error);
    throw new Error(
      error.response?.data?.message || "Failed to initiate payment"
    );
  }
};

// ************ This method is used get the HTML with body and dynamic url from payment response ********************** //
export const capturePaymentWithBody = async (payData:any) => {
  const url:string = payData?.url;
  let data = JSON.stringify({
    body: payData?.data
  });

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: url,
    headers: {
      "Content-Type": "application/json",
    },
    data: data,
  };

  try {
    const response = await axios.request(config);
    console.log("Payment html Response ::::::::::", response.data);
  
    return { success: true, data: response.data, message: "Payment captured!!" };
  } catch (error: any) {
    console.error("Payment Error ::::::::", error?.response?.data || error);
    
    return { success: false, data: null, message: error?.response?.data || "Payment failed!" };
  }
};

// **** This method capures the payment from web to create wallet **************** //
export const makePaymentWithStaticData = async (payData: any, lang:string,res:any) => {
  let data = new FormData();
  data.append("client_key", payData?.client_key ?? "65e509c7-c359-4ae7-ba61-05b55e1d6c54");
  data.append("order_id", payData?.order_id ?? "ORDundefined2");
  data.append("order_amount", payData?.order_amount ?? "0.11");
  data.append("card_number", payData?.card_number ?? "");
  data.append("card_exp_month", payData?.card_exp_month ?? "");
  data.append("card_exp_year", payData?.card_exp_year ?? "");
  data.append("card_cvv2", payData?. card_cvv2 ?? "");
  data.append("payer_phone", payData?.payer_phone ?? "");
  data.append("payer_country", payData?.payer_country ?? "");
  data.append("payer_address", payData?.payer_address ?? "");
  data.append("action", payData?.action ?? "SALE");
  data.append("payer_zip", payData?.payer_zip ?? "");
  data.append("payer_ip", payData?.payer_ip ?? "176.44.76.100");
  data.append("order_currency", payData?.order_currency ?? "SAR");
  data.append("payer_first_name", payData?.payer_first_name ?? "");
  data.append("payer_city", payData?.payer_city ?? "");
  data.append("auth", payData?.auth ?? "N");
  data.append("payer_last_name", payData?.payer_last_name ?? "");
  data.append("order_description", payData?.order_description ?? "SNBLA saving wallet");
  data.append("payer_email", payData?.payer_email ?? "");
  data.append("term_url_3ds",  payData?.term_url_3ds);
  data.append("recurring_init", "N");
  data.append("req_token", "N");
  data.append("merchant_origin", "'http://pay.edfapay.com");
  data.append("card_scheme", payData?.card_scheme ?? "VISA");
  data.append("hash", payData?.hash ?? "");

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: "https://api.edfapay.com/payment/post",
    headers: {
      ...data.getHeaders(),
    },
    data: data,
  };

  
  try {
    const response = await axios.request(config);
    let cardNumber = JSON.parse(JSON.stringify(payData?.card_number))
    // create payment records
    delete payData?.stack?.card_exp_year
    delete payData?.stack?.card_cvv2
    delete payData?.stack?.card_exp_month
    const paymentCreatePayload = { 
      order_id: payData?.order_id, 
      userId: payData?.userId, 
      amount: payData?.order_amount, 
      status:  response?.data?.status ?? "pending", 
      trans_id: response?.data?.trans_id, 
      hash: payData?.hash, 
      stack: payData, 
      method: payData.method, 
      id: payData?.userId, 
      merchantId: payData?.merchantId, 
      card : maskCardNumber(cardNumber) ?? ""  //encryptCard(cardNumber) : ""
    }
    delete paymentCreatePayload?.stack?.card_number;
    console.log("add payments :::::", cardNumber, paymentCreatePayload)
    // adding the payment using status and card details 
    let addPayment = await updatePaymentService('en', paymentCreatePayload )
    console.log("addPayment :::::::::::::", addPayment)
    console.log("First payment created ::::::::::", response?.data);
    if (addPayment?.success) {
          const notificationPayload: any = {
            userLang: lang,
            body: {
              userId: payData?.userId,
              title: "Payment Received Successfully",
              body: "Thank you for your payment! Your transaction has been successfully processed with SNBLA.",
            }
          };
          let notify: any = await sendNotificationController(notificationPayload, res)
          console.log("notify payment init :::::", notify)
      }
    // const payloadData:any = {
    //   url: response?.data?.redirect_url,
    //   data: response?.data?.redirect_params?.body
    // }
    // for now as unable to get status 
    const htmlResponse:any = {} // await capturePaymentWithBody(payloadData)
    if(response?.data?.result !== 'ERROR') {
      return { success: true, data: htmlResponse, paymentData: response?.data,  message: "Payment captured!!" };
    } else {
      return { success: false, data: htmlResponse, paymentData: response?.data,  message: response?.data?.error_message };
    }
  } catch (error: any) {
    console.error("Payment Error ::::::::", error?.response?.data || error); 
    return { success: false, data: null, message: error?.response?.data || "Payment failed!" };
  }
};

export const fetchEdfaPaymentStatus = async (payloadData: any) => {
  // try {
    const { email, transId, userId, merchantId, walletId, cardNumber }:any = payloadData;
    console.log(" status payloadData :::::::::::", payloadData)
    const password:any = process.env.EDFA_PAY_API_PASSWORD ?? 'fec21a941689a0471e5ce492826ccdb6';
    const client_key:any = process.env.EDFA_PAY_API_KEY;
    const paymentData:any = await getPaymentsService('en', {userId, merchantId, trans_id: transId, isInternal: true })
    const payment = paymentData?.data
    // const card:any = payment?.cardNumber ? isEncryptedPattern(payment?.cardNumber) ? decryptCard(payment?.cardNumber) : payment?.cardNumber : "";
    console.log("hash details ::::::::::", transId, password, cardNumber, email)
    const hashValue = orderStatusHash(transId, password, cardNumber, email);
    // Extract dynamic parameters from the request
    let data = QueryString.stringify({
      'action': 'GET_TRANS_STATUS',
      'client_key': client_key ?? '65e509c7-c359-4ae7-ba61-05b55e1d6c54',
      'trans_id': transId ?? '',
      'hash': hashValue 
    });
    
    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: 'https://api.edfapay.com/payment/post',
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data : data
    };
    
   let response = await axios.request(config);
   if(response?.data?.result === 'ERROR') {
      return {message: "Status fetched failed", data: response?.data, success: false};
   }
   console.log("Payment status ::::::::::", response?.data)
  //  const paymentUpdatePayload = {
  //    order_id: payment?.orderId,
  //    userId: payment?.userId,
  //    amount: payment?.amount,
  //    status: response?.data?.status,
  //    trans_id: payment?.transactionId,
  //    walletId: walletId,
  //    id: payment?.userId,
  //    rewardType: "Cashback",
  //    merchantId: payment?.merchantId,
  //  };
  console.log("paymentUpdatePayload ::::::::::::::", payment);
  
  // adding the payment using status and card details 
  if(response?.data?.status === 'SETTLED') {
    console.log("Update payment here ::::::::::::::")
    const paymentUpdate = await db?.Payment.update({status: response?.data?.status}, { where: { transactionId: transId } })// await updatePaymentService('en', paymentUpdatePayload)
    console.log("paymentUpdate ::::::::::::::", paymentUpdate)
   }

   delete payment?.stack;
   delete payment?.cardNumber;

   return {
      message: "Status fetched successfully", 
      data: {...payment}, 
      paymentData: {...response?.data}, 
      success: response?.data?.status === 'SETTLED' ? true : false
    };

  // } catch (error: any) {
  //   console.log("error ::::: EDFA Status:::", error.response?.data);
  //   throw new Error(
  //     error.response?.data?.message || "Failed to get payment status"
  //   );
  // }
};

// Function to create payment
export const createEdfaPayment = async (data) => {
  try {
    const response = await client.post("/payments", data);
    return response.data;
  } catch (error: any) {
    console.log("error :::::EDFA:::", error);
    throw new Error(
      error.response?.data?.message || "Failed to create payment"
    );
  }
};

// Function to verify payment
export const verifyEdfaPayment = async (paymentId) => {
  try {
    const response = await client.get(`/payments/${paymentId}/verify`);
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Failed to verify payment"
    );
  }
};
