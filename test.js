let key = 9876543210
// Function to encrypt a number
const encryptNumber = (number, nKey = key) => {
  return number ^ nKey;  // XOR the number with the key
}

const decryptNumber = (encryptedNumber, nKey = key) => {
    return encryptedNumber ^ nKey;  // XOR the encrypted number with the key
  }
 
const id = encryptNumber(117)
console.log(id)

// ***************************************** EDFA Pay *************************************************************//

const axios = require('axios');
const FormData = require('form-data');
const CryptoJS = require('crypto-js');
// const generatePaymentHash = (params, merchantPass) => {
//   const {
//     order_id, // Equivalent to order.number
//     order_amount, // Equivalent to order.amount
//     order_currency, // Equivalent to order.currency
//     order_description, // Equivalent to order.description
//   } = params;

//   // Concatenate fields as per the new hash requirements
//   const toMd5 =
//     order_id + 
//     order_amount + 
//     order_currency + 
//     order_description + 
//     merchantPass;

//   // Generate hash using CryptoJS
//   const md5Hash = CryptoJS.MD5(toMd5.toUpperCase()).toString();
//   const sha1Hash = CryptoJS.SHA1(md5Hash);
//   const result = CryptoJS.enc.Hex.stringify(sha1Hash);

//   return result;
// };

// Define your parameters
// const params = {
//   action: 'SALE',
//   edfa_merchant_id: '65e509c7-c359-4ae7-ba61-05b55e1d6c54',
//   order_id: 'ORD001', // order.number
//   order_amount: '1.00', // order.amount
//   order_currency: 'SAR', // order.currency
//   order_description: 'An order', // order.description
//   payer_first_name: 'FisrtName',
//   payer_last_name: 'LastName',
//   payer_city: 'Riyadh',
//   payer_zip: '12221',
//   payer_email: 'mahehsvar@yopmail.com',
//   payer_phone: '966565555555',
//   payer_ip: '176.44.76.222',
//   term_url_3ds: 'https://successorfailurl.com',
//   auth: 'N',
//   recurring_init: 'N',
// };

// Generate the hash
const merchantPass = `fec21a941689a0471e5ce492826ccdb6`; // Replace with your actual merchant password
// const hash = generatePaymentHash(params, merchantPass);

// Create FormData with the correct hash
// let data = new FormData();
// Object.entries(params).forEach(([key, value]) => {
//   data.append(key, value);
// });
// data.append('hash', hash);

// // Make the API call
// let config = {
//   method: 'post',
//   maxBodyLength: Infinity,
//   url: 'https://api.edfapay.com/payment/initiate',
//   headers: { 
//     ...data.getHeaders()
//   },
//   data: data,
// };

// axios.request(config)
//   .then((response) => {
//     console.log('Response:', JSON.stringify(response.data));
//   })
//   .catch((error) => {
//     console.error('Error:', error.response ? error.response.data : error.message);
//   });


// *************** refund ****************************

// Function to generate the hash
// const generateRefundHash = (params, merchantPass) => {
//   const {
//     order_id,
//     amount,
//   } = params;

//   // Concatenate fields as per the hash requirements
//   const toMd5 = order_id + amount + merchantPass;

//   // Generate hash using CryptoJS
//   const md5Hash = CryptoJS.MD5(toMd5.toUpperCase()).toString();
//   const sha1Hash = CryptoJS.SHA1(md5Hash);
//   const result = CryptoJS.enc.Hex.stringify(sha1Hash);

//   return result;
// };

// // Define your parameters
// const params = {
//   order_id: "ORD001",
//   amount: "1.00",
// };

// // Generate the hash
// // const merchantPass = "********************"; // Replace with your actual merchant password
// const hash = generateRefundHash(params, merchantPass);

// // Prepare data for the request
// let data = JSON.stringify({
//   "gwayId": "65e509c7-c359-4ae7-ba61-05b55e1d6c54",
//   "order_id": params.order_id,
//   "edfa_merchant_id": "65e509c7-c359-4ae7-ba61-05b55e1d6c54",
//   "hash": hash,
//   "payer_ip": "176.44.76.222",
//   "amount": params.amount
// });

// let config = {
//   method: 'post',
//   maxBodyLength: Infinity,
//   url: 'https://api.edfapay.com/payment/refund',
//   headers: { 
//     'Content-Type': 'application/json'
//   },
//   data: data
// };

// axios.request(config)
//   .then((response) => {
//     console.log("refund :::::::::::", JSON.stringify(response.data));
//   })
//   .catch((error) => {
//     console.log(error);
//   });


// ************* recurring ********************* //

// Function to generate the hash
const generateHash = (params, merchantPass) => {
  const {
    order_id,
    order_amount,
    order_description,
    recurring_token,
  } = params;

  // Concatenate fields as per the hash requirements
  const toMd5 = order_id + order_amount + order_description + recurring_token + merchantPass;

  // Generate hash using CryptoJS
  const md5Hash = CryptoJS.MD5(toMd5.toUpperCase()).toString();
  const sha1Hash = CryptoJS.SHA1(md5Hash);
  const result = CryptoJS.enc.Hex.stringify(sha1Hash);

  return result;
};

// Define your parameters
const params = {
  order_id: "ORD001",
  order_amount: 0.11,
  order_description: "Recurring test order",
  recurring_token: "58ccf36e-466f-11ee-840d-7a6dc1121caa",
};

const sessionHash = generateHash(params, merchantPass);

// Prepare data for the request
let data = JSON.stringify({
  "order_id": params.order_id,
  "merchant_id": "65e509c7-c359-4ae7-ba61-05b55e1d6c54",
  "hash": sessionHash, // Insert the generated hash
  "action": "RECURRING_SALE",
  "order_amount": params.order_amount,
  "primary_order_id": params.order_id,
  "order_description": params.order_description,
  "payer_ip": "176.44.76.222",
  "recurring_token": params.recurring_token
});

let config = {
  method: 'post',
  maxBodyLength: Infinity,
  url: 'https://api.edfapay.com/payment/recurring',
  headers: { 
    'Content-Type': 'application/json'
  },
  data: data
};

axios.request(config)
  .then((response) => {
    console.log(JSON.stringify(response.data));
  })
  .catch((error) => {
    console.log(error);
  });
