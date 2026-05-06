import twilio from 'twilio';

// Twilio credentials from the Twilio Console
const accountSid:any = process.env.TWILIO_ACCOUNT_ID; // Replace with your Account SID
const accountServiceId:any = process.env.TWILIO_VERIFY_ID // Verify service id
const authToken:any = process.env.TWILIO_TOKEN;   // Replace with your Auth Token
const fromNumber:any = process.env.TWILIO_FROM_NO; // Twilio from phone number 

// Create Twilio client
const client = twilio(accountSid, authToken);


// Test: verify services send API
export const sendVerificationCode = async(phoneNumber:any)=> {
    try {
      const verification = await client.verify.v2.services(accountServiceId)
        .verifications
        .create({ to: phoneNumber, channel: 'sms' });
      console.log('Verification sent:', verification);
      return { success: true, status: verification.status };
    } catch (error:any) {
      console.error('Error sending verification:', error?.message);
      return { success: false, error: error.message };
    }
  }

// Test: Verify service verify API
export async function verifyCode(phoneNumber:any, code:any) {
    try {
      const verificationCheck = await client.verify.v2.services(accountServiceId)
        .verificationChecks
        .create({ to: phoneNumber, code: code });
      console.log('Verification check status:', verificationCheck.status);
      return { success: verificationCheck.status ==='pending' ? false : true, status: verificationCheck.status };
    } catch (error:any) {
      console.error('Error verifying code:', error?.message);
      return { success: false, error: error.message };
    }
  }
