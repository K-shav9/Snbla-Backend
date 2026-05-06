import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const generateUniqueName = (originalname: any) => {
  const ext = path.extname(originalname);
  const uniqueSuffix = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
  return `${uniqueSuffix}${ext}`;
};

const cleanupTempFiles = (attachments: any, tempFolder: any) => {
  attachments.forEach(({ filename }: any) => {
    const filePath = path.join(tempFolder, filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  });
};

// Generate a random 6-digit OTP
const generateOtp = (): string => Math.floor(100000 + Math.random() * 900000).toString();

const generateHash =(secretKey:any, params:any)=> {
  // Convert parameters into a sorted string (alphabetical order)
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');

  // Generate hash using HMAC with SHA256
  return crypto
    .createHmac('sha256', secretKey)
    .update(sortedParams)
    .digest('hex');
}

/**
 * Generates a random alphanumeric key of the specified length.
 * @param length Length of the key to generate (default is 24).
 * @returns A randomly generated alphanumeric string in uppercase.
 */
const generateRandomKey = (length: number = 24): string => {
  let key = '';
  while (key.length < length) {
    key += Math.random().toString(36).substring(2).toLowerCase();
  }
  return key.substring(0, length); // Ensure the key is exactly the desired length
};



let orderCounter: Record<number, number> = {};

const generateOrderId = async (userId: number, merchantId: number) => {
  // const walletData: any = await db?.Wallet?.findOne({
  //     order: [['createdAt', 'DESC']], // Fetch the most recent wallet entry
  // });
  // console.log("walletData ::::::::", walletData);
  
  // Generate a random 4-digit number
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  
  // Generate new order ID
  const orderId = `ORD${userId}${merchantId}${randomNumber}`;
  return orderId;
};

const updateOrderId =(orderId: string): any =>{
  // Use a regular expression to extract the components
  const match = orderId?.match(/^ORD(\d+)(\d+)$/);
  if (!match) {
    throw new Error("Invalid orderId format");
  }

  const userId = match[1]; // Extract userId (e.g., 15 from ORD152)
  let commonNumber = parseInt(match[2], 10); // Extract and convert the common number to a number (e.g., 2)

  commonNumber += 1; // Increment the common number

  // Reconstruct the orderId
  return {string: 'ORD', userid: userId, number: Number(match[2])};
}
const generateStrongPassword =(length = 12)=> {
  const upperCaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowerCaseChars = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  
  const allChars = upperCaseChars + lowerCaseChars + numbers + specialChars;

  // Ensure that the password has at least one character from each category
  const getRandomChar = (chars) => chars.charAt(Math.floor(Math.random() * chars.length));

  let password = '';
  
  // Add at least one character from each category to meet password strength criteria
  password += getRandomChar(upperCaseChars);
  password += getRandomChar(lowerCaseChars);
  password += getRandomChar(numbers);
  password += getRandomChar(specialChars);

  // Fill the remaining length with random characters from all categories
  for (let i = password.length; i < length; i++) {
    password += getRandomChar(allChars);
  }

  // Shuffle the password to ensure randomness
  password = password.split('').sort(() => Math.random() - 0.5).join('');

  return password;
}

const algorithm = "aes-256-cbc";
const secretKey = crypto.createHash("sha256").update("my-secret-key").digest(); // Fixed 32-byte key
const iv = Buffer.from("1234567890123456"); // 16-byte IV (DO NOT HARDCODE IN PRODUCTION)

// Encrypt function
const encryptCard = (cardNumber: string): string => {
  const cipher = crypto.createCipheriv(algorithm, secretKey, iv);
  let encrypted = cipher.update(cardNumber, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
};

// Decrypt function
const decryptCard = (encryptedData: string): string => {
  try {
    const decipher = crypto.createDecipheriv(algorithm, secretKey, iv);
    let decrypted = decipher.update(encryptedData, "hex", "utf8");
    decrypted += decipher.final("utf8");
    console.log("Decrypted Card:", decrypted);
    return decrypted;
  } catch (error:any) {
    console.error("Decryption failed:", error.message);
    return "Error decrypting";
  }
};

// check if card is incrypted or not
const isEncryptedPattern = (input: string): boolean => {
  // Regular expression to check if input is a valid hexadecimal string
  const hexRegex = /^[a-fA-F0-9]+$/;
  
  console.log("card length :::::::::", input?.length)
  // Check if the length is a multiple of 32 (since AES-256-CBC outputs 16-byte blocks)
  const isValidLength = input?.length > 16;
  console.log("isValidLength :::::::", isValidLength)
  // Check if the input follows the pattern
  return hexRegex?.test(input) && isValidLength;
};

// mast user card number -----
const maskCardNumber = (cardNumber:any) => {
  if (typeof cardNumber !== 'string') {
    cardNumber = String(cardNumber);
  }
  // Ensure card number is at least 16 characters long
  if (cardNumber?.length < 16) {
    return ''
  }
  return cardNumber.slice(0, 2) + "**********" + cardNumber.slice(-4);
};

// check masked number 
const isValidMaskedCardNumber =(cardNumber:any)=> {
  const regex = /^\d{6}\*{6}\d{4}$/;
  return regex.test(cardNumber);
}

const generateReferralCode =(length = 12)=> {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let referralCode = '';
  for (let i = 0; i < length; i++) {
      referralCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return referralCode;
}

const getPaymentMessage = (status:string, lang:string) => {
  let upStatus:string = status?.toLocaleUpperCase()
  const messages = {
      REDIRECT: {
          title_en: "Payment Redirected",
          title_ar: "تم إعادة توجيه الدفع",
          description_en: "Your payment is being processed and will be redirected shortly.",
          description_ar: "يتم معالجة دفعتك وسيتم إعادة توجيهها قريبًا.",
          body: "Your payment is being redirected."
      },
      CANCELLED: {
          title_en: "Payment Cancelled",
          title_ar: "تم إلغاء الدفع",
          description_en: "Your payment has been cancelled. If this was a mistake, please try again.",
          description_ar: "تم إلغاء دفعتك. إذا كان هذا عن طريق الخطأ، يرجى المحاولة مرة أخرى.",
          body: "Your payment was cancelled."
      },
      DECLINED: {
          title_en: "Payment Declined",
          title_ar: "تم رفض الدفع",
          description_en: "Your payment was declined. Please check with your bank or try another method.",
          description_ar: "تم رفض دفعتك. يرجى التحقق من البنك أو المحاولة بطريقة أخرى.",
          body: "Your payment was declined."
      },
      SETTLED: {
          title_en: "Payment Received Successfully",
          title_ar: "تم استلام الدفعة بنجاح",
          description_en: "Thank you for your payment! Your transaction has been successfully processed with Snbla.",
          description_ar: "شكرًا لك على دفعتك! تمت معالجة معاملتك بنجاح مع Snbla.",
          body: "Thank you for your payment! Your transaction has been successfully processed with Snbla."
      }
  };
  
  return messages[upStatus] || messages["SETTLED"]; // Default to SETTLED if status is unknown
};

export {
  generateUniqueName,
  cleanupTempFiles,
  generateOtp,
  generateHash,
  generateRandomKey,
  generateOrderId,
  updateOrderId,
  generateStrongPassword,
  encryptCard,
  decryptCard,
  maskCardNumber,
  isEncryptedPattern,
  generateReferralCode,
  isValidMaskedCardNumber,
  getPaymentMessage
}