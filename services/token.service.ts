import jwt from 'jsonwebtoken';
import { db } from '../config/database';
import AppError from '../utils/errorHandler';

const generateToken = async (user: any, expire: string = '1d', type: string = 'access') => {
    // Prepare the payload from the user object
    const payload = {
        id: user.id,
        roleId: user?.roleId,
        phoneNumber: user?.phoneNumber,
        name: user?.name,
        email: user?.email,
    };

    // Choose secret key based on token type (access or refresh)
    const secretKey = process.env.JWT_SECRET_KEY || 'default_secret_key'; // Make sure to set this in your .env file
    const expiresIn = expire || '1d';  // Default expiration is 1 day if `expire` is not passed

    // Generate the JWT token with the specified payload, secret, and expiration
    const token = jwt.sign(payload, secretKey);

    return token;
};

const verifyToken = async (token: string) => {
    try {
      const secretKey = process.env.JWT_SECRET_KEY || 'default_secret_key';
  
      // Verify the token and extract the payload
      const decoded = jwt.verify(token, secretKey);
  
      return decoded;
    } catch (error) {
      // Handle verification errors like token expiration or invalid signature
      throw new AppError("Invalid or expired token", 401);
    }
  };

const verifyTokenInDb = async (authHeader: any) => {
    const token = authHeader?.split(" ")[1];
    const tokenData = token && (await db.Token.findOne({ where: { token } }))
    return tokenData;
}

const handleExpiredToken = async (authHeader: any) => {
    const token = authHeader?.split(" ")[1];
    if (token) {
        const deleted = await db.Token.destroy({ where: { token } });
        console.log(deleted ? "Expired token removed." : "Expired token not found.");
    }
}

export { generateToken, verifyToken, verifyTokenInDb, handleExpiredToken };

