// src/types/models.ts

export interface AdminAttributes {
    id: string;
    email: string;
    username: string;
    password: string;
    roleId: number;
    isActive: boolean;
    isPasswordChanged: boolean;
    isMerchant?: boolean;
    isUser?: boolean;
    mobileNumber?: string;
    activateAccount?: boolean;
    referral_code?:string
    
    // Method to convert to safe object without sensitive data
    toSafeObject(): Omit<AdminAttributes, 'password'>;
    
    // Method to compare passwords (authentication)
    login(password: string): Promise<boolean>;
  }
  
  export interface TokenAttributes {
    token: string;
    adminId: string;
  }
  