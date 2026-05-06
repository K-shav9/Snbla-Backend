import { loginServices } from "../services/auth.service";  // Ensure named import

// Define the types for User and AuthPayload
interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

interface AuthPayload {
  token: string;
  user: User;
}

class AuthAPI {
  // Register method to register a new user
  async register({
    username,
    email,
    password,
  }: {
    username: string;
    email: string;
    password: string;
  }): Promise<AuthPayload> {
    // Logic to register a user
    return {
      token: "generated-token",  // For example purposes
      user: { id: 1, username, email, role: "user" },
    };
  }

  // Login method to authenticate and generate a token
  async login({
    email,
    password,
  }: {
    email: string;
    password: string;
  }): Promise<AuthPayload> {
    // Logic to log in a user
    const lang='en'
    const { token, user }: any = await loginServices(lang, email, password);
    return { token, user };
  }

  // Change Password method to update user password
  async changePassword(userId: number, newPassword: string): Promise<boolean> {
    // Logic to change password
    return true;
  }

  // Logout method to log out a user
  async logout(): Promise<boolean> {
    // Logic to log out a user
    return true;
  }
}

// Create an instance of AuthAPI and export it
export const authAPI = new AuthAPI();
