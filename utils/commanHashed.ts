import CryptoJS from "crypto-js";

// Function to generate the hash the payment initiate 
export const generatePaymentHash = (params:any, merchantPass:any) => {
  const {
    order_id, // Equivalent to order.number
    order_amount, // Equivalent to order.amount
    order_currency, // Equivalent to order.currency
    order_description, // Equivalent to order.description
  } = params;

  // Concatenate fields as per the new hash requirements
  const toMd5 =
    order_id + 
    order_amount + 
    order_currency + 
    order_description + 
    merchantPass;

  // Generate hash using CryptoJS
  const md5Hash = CryptoJS.MD5(toMd5.toUpperCase()).toString();
  const sha1Hash = CryptoJS.SHA1(md5Hash);
  const result = CryptoJS.enc.Hex.stringify(sha1Hash);

  return result;
};

export const generateRecurHash = (params:any, merchantPass:any) => {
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


export const generateHashForCardDetails = (params: any, password: string) => {
  const { card_number, email } = params;

  var password = password ?? "fec21a941689a0471e5ce492826ccdb6";

  var cardNumber = card_number ?? "";
  var emailAddress = email ?? "";

  const ReverseString = (str:any) => [...str].reverse().join("");

  console.log(cardNumber.substr(0, 6));
  console.log(cardNumber.substr(-4));
  console.log(ReverseString(cardNumber.substr(0, 6) + cardNumber.substr(-4)));
  console.log(ReverseString(emailAddress));

  var final = (
    ReverseString(emailAddress) +
    password +
    ReverseString(cardNumber.substr(0, 6) + cardNumber.substr(-4))
  ).toUpperCase();
  var finalHash = CryptoJS.MD5(final).toString();
  console.log("Final hash :::::::", finalHash);

  return finalHash;
};


export const orderStatusHash = (transId:string, password:string, card:string, email:string) => {
  var trans_id = transId ?? "";
  var PASSWORD = password ?? "";
  var card_number = card ?? "";
  var email = email ?? ""
  console.log("Status Hash Data :::::", trans_id, email, password, card_number)
  
  const ReverseString = (str: string) => [...str].reverse().join('');
  
  let reversedEmail = ReverseString(email);
  let reversedCard = ReverseString(card_number.substr(0, 6) + card_number.substr(-4));
  let result = (reversedEmail + PASSWORD + trans_id + reversedCard).toUpperCase();
  
  let finalResult = CryptoJS.MD5(result).toString()
  console.log("Hash result :::::::::", finalResult)
  return finalResult
}