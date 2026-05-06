import dotenv from "dotenv";
dotenv.config();

const smtpConfig = {
  host: process.env.SMTP_HOST || "maheshvar.smartdata@gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
};

export default smtpConfig;
