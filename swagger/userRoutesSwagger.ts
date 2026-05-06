/**
 * @swagger
 * /api/v1/auth/my-profile:
 *  get:
 *   tags: ["User"]
 *   summary: Get user profile details
 *   description: API to fetch the logged-in user's profile details and verify if the user is authenticated.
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
 *         example: Bearer ***********************
 *       description: Bearer token for authentication.
 *     - in: cookie
 *       name: i18next
 *       required: false
 *       schema:
 *         type: string
 *         example: en
 *       description: Cookie for language preference.
 *   responses:
 *     200:
 *       description: User profile retrieved successfully.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: integer
 *                 example: 1
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               phoneNumber:
 *                 type: string
 *                 example: "+91*********"
 *               email:
 *                 type: string
 *                 example: "John.doe@yopmail.com"
 *               role:
 *                 type: string
 *                 example: "Admin"
 *     401:
 *       description: Unauthorized or invalid Bearer token.
 *     500:
 *       description: Internal server error.
 */


/**
 * @swagger
 * /api/v1/wallet/get-all:
 *   get:
 *     tags:
 *       - "Wallet"
 *     summary: "Get Wallet List"
 *     description: "API to fetch wallet details for merchants or users. This endpoint requires authentication via a Bearer token."
 *     consumes:
 *       - application/json
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *           example: 15
 *         description: "The ID of the user or merchant whose wallet details are to be fetched."
 *       - in: cookie
 *         name: i18next
 *         required: false
 *         schema:
 *           type: string
 *           example: en
 *         description: "Cookie for language preference."
 *     responses:
 *       200:
 *         description: Wallet details retrieved successfully.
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
 *                   example: "Wallet details fetched successfully."
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       walletId:
 *                         type: integer
 *                         example: 101
 *                       balance:
 *                         type: number
 *                         format: float
 *                         example: 2500.75
 *                       currency:
 *                         type: string
 *                         example: "USD"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-01-23T10:25:43.511Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-01-23T11:25:43.511Z"
 *       401:
 *         description: Unauthorized or invalid Bearer token.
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
 *                   example: "Unauthorized. Bearer token is missing or invalid."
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
 *                   example: "Internal server error. Please try again later."
 */


/**
 * @swagger
 * /api/v1/wallet/redeem-wallet:
 *   post:
 *     tags:
 *       - "Wallet"
 *     summary: "Redeem Wallet Balance"
 *     description: "API to redeem a specific amount from the wallet balance of a user. Authorization is required."
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Accept-Language
 *         required: true
 *         schema:
 *           type: string
 *           example: "en"
 *         description: "Language preference for the request, set forcefully to 'en'."
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               redeemAmount:
 *                 type: number
 *                 format: float
 *                 example: 10
 *                 description: "The amount to redeem from the wallet."
 *               merchantId:
 *                 type: integer
 *                 example: 20
 *                 description: "The ID of the merchant processing the redemption."
 *               userId:
 *                 type: integer
 *                 example: 15
 *                 description: "The ID of the user whose wallet balance is being redeemed."
 *     responses:
 *       200:
 *         description: "Redemption processed successfully."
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
 *                   example: "Wallet redeemed successfully."
 *                 data:
 *                   type: object
 *                   properties:
 *                     redeemAmount:
 *                       type: number
 *                       format: float
 *                       example: 10
 *                     merchantId:
 *                       type: integer
 *                       example: 20
 *                     userId:
 *                       type: integer
 *                       example: 15
 *                     remainingBalance:
 *                       type: number
 *                       format: float
 *                       example: 90
 *                       description: "The remaining wallet balance after redemption."
 *       400:
 *         description: "Invalid request data."
 *       404:
 *         description: "User or wallet not found."
 *       500:
 *         description: "Internal server error."
 */
