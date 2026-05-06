/**
 * @swagger
 * /api/v1/admin/request-merchant:
 *   post:
 *     tags:
 *       - Landing Page
 *     summary: Submit a merchant request from the landing page
 *     description: API to allow users to request becoming a merchant partner directly from the landing page without requiring a Bearer token. The request data can be initialized randomly.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - firstName
 *               - lastName
 *               - businessEmail
 *               - mobileNumber
 *               - whichBestDescribesYou
 *               - description
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "Random Merchant"
 *                 description: The full name of the merchant.
 *               firstName:
 *                 type: string
 *                 example: "Random"
 *                 description: The first name of the merchant.
 *               lastName:
 *                 type: string
 *                 example: "Merchant"
 *                 description: The last name of the merchant.
 *               businessEmail:
 *                 type: string
 *                 example: "randommerchant@yopmail.com"
 *                 description: The business email of the merchant.
 *               mobileNumber:
 *                 type: string
 *                 example: "1234567890"
 *                 description: The mobile number of the merchant.
 *               whichBestDescribesYou:
 *                 type: string
 *                 example: "Merchant"
 *                 description: A short description of the user's role or business type.
 *               description:
 *                 type: string
 *                 example: "I would like to inquire about becoming a merchant partner."
 *                 description: Additional details about the merchant's request.
 *               isAdmin:
 *                 type: boolean
 *                 example: true
 *                 description: Indicates if the requester is an admin.
 *               isActive:
 *                 type: boolean
 *                 example: true
 *                 description: Indicates if the requester is active.
 *     parameters:
 *       - in: header
 *         name: Accept-Language
 *         required: false
 *         schema:
 *           type: string
 *           example: en
 *         description: Language preference for the request.
 *       - in: header
 *         name: Content-Type
 *         required: true
 *         schema:
 *           type: string
 *           example: application/json
 *         description: Content type for the request.
 *       - in: cookie
 *         name: i18next
 *         required: false
 *         schema:
 *           type: string
 *           example: en
 *         description: Cookie for language preference.
 *     responses:
 *       200:
 *         description: Merchant request submitted successfully.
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
 *                   example: "Merchant request submitted successfully."
 *       400:
 *         description: Invalid input data.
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
 *                   example: "Invalid input data."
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
