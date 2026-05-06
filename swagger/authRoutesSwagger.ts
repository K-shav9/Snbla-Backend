/**
 * @swagger
 * /api/v1/auth/register:
 *  post:
 *   tags: ["Auth"]
 *   summary: Add Admin Registration
 *   description: API used to register a new admin
 *   consumes:
 *     - application/json
 *   parameters:
 *      - in: body
 *        name: Admin Registration
 *        description: Admin registration details
 *        schema:
 *          type: object
 *          required:
 *            - email
 *            - password
 *            - mobileNumber
 *            - name
 *          properties:
 *            email:
 *              type: string
 *              format: email
 *              example: "testuser@example.com"
 *            password:
 *              type: string
 *              example: "TestPassword123"
 *            mobileNumber:
 *              type: string
 *              example: "1234567890"
 *            name:
 *              type: string
 *              example: "Test User"
 *   responses:
 *     201:
 *       description: Admin registered successfully
 *     400:
 *       description: Invalid request
 *     500:
 *       description: Internal server error
 */

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     tags:
 *       - "Auth"
 *     summary: "Admin Login and merchant login"
 *     description: "API used for admin/merchant login"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "testuser@example.com"
 *               password:
 *                 type: string
 *                 example: "TestPassword123"
 *     responses:
 *       200:
 *         description: "Login successful"
 *       400:
 *         description: "Invalid request"
 *       500:
 *         description: "Internal server error"
 */

/**
 * @swagger
 * /api/v1/auth/forgot-password:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Send a password reset email
 *     description: API to send a password reset email containing a reset URL linked to a token for admin and merchant users.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "merchant@yopmail.com"
 *                 description: The email address of the admin or merchant user to send the reset URL.
 *     responses:
 *       200:
 *         description: Password reset email sent successfully with the reset URL.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Reset password email sent successfully."
 *                 resetUrl:
 *                   type: string
 *                   example: "http://localhost:3000/reset-password?token=exampleToken"
 *       400:
 *         description: Invalid email or missing parameters.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid email or missing parameters."
 *       401:
 *         description: Unauthorized or invalid token.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized or invalid token."
 *       403:
 *         description: User is not authorized to reset the password.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User is not authorized to reset the password."
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error."
 */


/**
 * @swagger
 * /api/v1/auth/reset-password:
 *  patch:
 *   tags: ["Auth"]
 *   summary: Reset password using token from email URL
 *   description: API to reset the admin and merchant password using the token received in the reset URL from the email.
 *   consumes:
 *     - application/json
 *   security:
 *     - bearerAuth: []
 *   parameters:
 *     - in: header
 *       name: Content-Type
 *       required: true
 *       schema:
 *         type: string
 *         example: application/json
 *       description: Content type for the request.
 *     - in: header
 *       name: Authorization
 *       required: true
 *       schema:
 *         type: string
 *         example: "Bearer <your-token-here>"
 *       description: Bearer token containing the URL token for password reset.
 *     - in: cookie
 *       name: i18next
 *       required: false
 *       schema:
 *         type: string
 *         example: en
 *       description: Cookie for language preference.
 *     - in: body
 *       name: Reset Password Request
 *       description: New password details.
 *       schema:
 *         type: object
 *         required:
 *           - password
 *         properties:
 *           password:
 *             type: string
 *             example: "NewPassword@123"
 *             description: The new password to be set.
 *   responses:
 *     200:
 *       description: Password reset successfully.
 *     400:
 *       description: Invalid or expired token, or missing parameters.
 *     401:
 *       description: Unauthorized or invalid bearer token.
 *     500:
 *       description: Internal server error.
 */


/**
 * @swagger
 * /api/v1/auth/request-otp:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Request an OTP for mobile authentication
 *     description: API to request a one-time password (OTP) for user authentication on Web, iOS, and Android platforms.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "+91XXXXXXXXXX"
 *                 description: User's phone number to which the OTP will be sent.
 *     responses:
 *       200:
 *         description: OTP sent successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "OTP sent successfully to the provided phone number."
 *       400:
 *         description: Invalid phone number or missing parameters.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid phone number or missing parameters."
 *       401:
 *         description: Unauthorized or invalid token.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized or invalid token."
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error."
 */

/**
 * @swagger
 * /api/v1/auth/profile:
 *  patch:
 *   tags: ["Auth"]
 *   summary: Update admin and merchant profile
 *   description: API to update the profile details of a logged-in merchant and admin.
 *   consumes:
 *     - application/json
 *   security:
 *     - bearerAuth: []
 *   parameters:
 *     - in: header
 *       name: Authorization
 *       required: true
 *       schema:
 *         type: string
 *         example: "Bearer <your-token-here>"
 *       description: Bearer token for merchant or admin authentication.
 *     - in: header
 *       name: Cookie
 *       required: false
 *       schema:
 *         type: string
 *         example: i18next=en
 *       description: Language preference for the request.
 *     - in: body
 *       name: User Profile
 *       required: true
 *       description: Profile details to be updated.
 *       schema:
 *         type: object
 *         required:
 *           - name
 *           - phoneNumber
 *         properties:
 *           name:
 *             type: string
 *             example: "Test User"
 *           contactName:
 *             type: string
 *             example: "Test Contact Name"
 *           phoneNumber:
 *             type: string
 *             example: "+911234567890"
 *           address:
 *             type: string
 *             example: "123 Test St"
 *   responses:
 *     200:
 *       description: User profile updated successfully.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: "Profile updated successfully."
 *     400:
 *       description: Invalid request data.
 *     401:
 *       description: Unauthorized access.
 *     404:
 *       description: User not found.
 *     500:
 *       description: Internal server error.
 */

/**
 * @swagger
 * /api/v1/auth/resend-otp:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Resend OTP for web and mobile users
 *     description: API to resend the OTP for both web users and mobile users (iOS and Android).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "+91XXXXXXXXXX"
 *                 description: The user's phone number to which the OTP will be resent.
 *     responses:
 *       200:
 *         description: OTP resent successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "OTP resent successfully to the provided phone number."
 *       400:
 *         description: Invalid phone number or missing parameters.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Phone number is required"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal server error."
 */



/**
 * @swagger
 * /api/v1/auth/login-user:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Login user with phone number and OTP (For web USER)
 *     description: API used to authenticate a user using their phone number and a one-time password (OTP).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *               - otp
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "+917318455186"
 *                 description: User's phone number.
 *               otp:
 *                 type: string
 *                 example: "177094"
 *                 description: One-time password for authentication.
 *     parameters:
 *       - in: header
 *         name: Accept-Language
 *         required: false
 *         schema:
 *           type: string
 *           example: en
 *         description: Language preference for the response.
 *       - in: cookie
 *         name: i18next
 *         required: false
 *         schema:
 *           type: string
 *           example: en
 *         description: Cookie for language preference.
 *     responses:
 *       200:
 *         description: User logged in successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "User logged in successfully."
 *       400:
 *         description: Invalid request or incorrect OTP.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Phone number and OTP are required."
 *       401:
 *         description: Unauthorized or missing token.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Unauthorized or missing token."
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal server error."
 */



/**
 * @swagger
 * /api/v1/auth/register-user:
 *  post:
 *   tags: ["Auth"]
 *   summary: Register / Login user for mobile platforms
 *   description: API used to register a new user for iOS and Android platforms. 
 *   consumes:
 *     - application/json
 *   parameters:
 *     - in: header
 *       name: Content-Type
 *       required: true
 *       schema:
 *         type: string
 *         example: application/json
 *       description: Content type for the request.
 *     - in: cookie
 *       name: i18next
 *       required: false
 *       schema:
 *         type: string
 *         example: en
 *       description: Cookie for language preference.
 *     - in: body
 *       name: Register Request
 *       description: User registration details for mobile platforms.
 *       schema:
 *         type: object
 *         required:
 *           - phoneNumber
 *           - otp
 *           - name
 *         properties:
 *           phoneNumber:
 *             type: string
 *             example: "+91**********"
 *             description: User's phone number.
 *           otp:
 *             type: string
 *             example: "******"
 *             description: One-time password for verification.
 *           name:
 *             type: string
 *             example: "John Doe"
 *             description: User's name.
 *   responses:
 *     201:
 *       description: User registered successfully.
 *     400:
 *       description: Invalid request or missing parameters.
 *     401:
 *       description: Unauthorized or invalid token.
 *     500:
 *       description: Internal server error.
 */

/**
 * @swagger
 * /api/v1/auth/register-user:
 *  post:
 *   tags: ["Auth"]
 *   summary: Register a user from plugins
 *   description: API to register a user by verifying their phone number and OTP.
 *   parameters:
 *     - in: header
 *       name: Content-Type
 *       required: true
 *       schema:
 *         type: string
 *         example: application/json
 *       description: The content type of the request.
 *     - in: header
 *       name: Cookie
 *       required: false
 *       schema:
 *         type: string
 *         example: i18next=en
 *       description: Language preference for the request.
 *   requestBody:
 *     required: true
 *     content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             phoneNumber:
 *               type: string
 *               example: "+911234567890"
 *               description: The user's phone number.
 *             otp:
 *               type: string
 *               example: "123456"
 *               description: The one-time password for verification.
 *             merchantId:
 *               type: integer
 *               example: 1
 *               description: The ID of the merchant.
 *             isPlugin:
 *               type: boolean
 *               example: true
 *               description: Indicates if the registration is via a plugin.
 *           required:
 *             - phoneNumber
 *             - otp
 *             - merchantId
 *   responses:
 *     200:
 *       description: User registered successfully.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: "User registered successfully."
 *               data:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 10
 *                   phoneNumber:
 *                     type: string
 *                     example: "+911234567890"
 *                   merchantId:
 *                     type: integer
 *                     example: 1
 *                   isPlugin:
 *                     type: boolean
 *                     example: true
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     example: "2025-01-22T12:00:00.000Z"
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     example: "2025-01-22T12:00:00.000Z"
 *     400:
 *       description: Invalid request data.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               error:
 *                 type: string
 *                 example: "Invalid request data."
 *     500:
 *       description: Internal server error.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               error:
 *                 type: string
 *                 example: "An unexpected error occurred."
 */


/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     tags:
 *       - "Auth"
 *     summary: "Logout"
 *     description: "API to log out admin, user, or merchant from the system. This invalidates their session token."
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         required: true
 *         schema:
 *           type: string
 *           example: "Bearer <your-token-here>"
 *         description: "Bearer token for authentication."
 *     responses:
 *       200:
 *         description: "Logout successful. The user's session has been terminated."
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Logout successful."
 *       400:
 *         description: "Invalid request. The token might be missing or malformed."
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Invalid request."
 *       500:
 *         description: "Internal server error. Something went wrong on the server."
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred."
 */
