/**
 * @swagger
 * /api/v1/plan/plans:
 *   get:
 *     tags:
 *       - "Offer"
 *     summary: "Get a list of merchant offers"
 *     description: "API to fetch a list of offers with optional query parameters. Authorization is required."
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           example: 100
 *         description: "The maximum number of offers to fetch."
 *       - in: header
 *         name: Authorization
 *         required: true
 *         schema:
 *           type: string
 *           example: "Bearer <your-token-here>"
 *         description: "Bearer token for authentication."
 *       - in: header
 *         name: Accept-Language
 *         required: true
 *         schema:
 *           type: string
 *           example: "en"
 *         description: "Language preference for the request, set forcefully to 'en'."
 *     responses:
 *       200:
 *         description: "List of offers retrieved successfully."
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "offers fetched successfully."
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       planId:
 *                         type: integer
 *                         example: 1
 *                       planName:
 *                         type: string
 *                         example: "Basic offer"
 *                       price:
 *                         type: number
 *                         format: float
 *                         example: 9.99
 *                       features:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example: ["Feature A", "Feature B"]
 *       400:
 *         description: "Invalid request data."
 *       500:
 *         description: "Internal server error."
 */

/**
 * @swagger
 * /api/v1/plan/plans:
 *   post:
 *     tags:
 *       - "Offer"
 *     summary: "Create a new offer"
 *     description: "API to create a new offer for a merchant. Authorization is required."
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               pageTitle:
 *                 type: string
 *                 example: "Save now and get up to 8% off your next booking with Eilago!"
 *               everyTimeDeposit:
 *                 type: string
 *                 example: "100"
 *               everyDepositEarn:
 *                 type: string
 *                 example: "5"
 *               offerEarning:
 *                 type: string
 *                 example: "8"
 *               offOnRecurring:
 *                 type: string
 *                 example: "3"
 *               thumbNail:
 *                 type: string
 *                 format: binary
 *                 description: "Upload a video thumbnail picture."
 *               promoPicture:
 *                 type: string
 *                 format: binary
 *                 description: "Upload a promotional picture."
 *               demoVideo:
 *                 type: string
 *                 format: binary
 *                 description: "Upload a promotional video."
 *               merchantId:
 *                 type: integer
 *                 example: 20
 *               price:
 *                 type: number
 *                 format: float
 *                 example: 10000
 *     responses:
 *       201:
 *         description: "Offer created successfully."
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
 *                   example: "Offer created successfully."
 *                 data:
 *                   type: object
 *                   properties:
 *                     planId:
 *                       type: integer
 *                       example: 101
 *       400:
 *         description: "Invalid request data."
 *       500:
 *         description: "Internal server error."
 */

/**
 * @swagger
 * /api/v1/plan/plans:
 *   delete:
 *     tags:
 *       - "Offer"
 *     summary: "Delete a offer"
 *     description: "API to delete an existing offer. Authorization is required."
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: planId
 *         required: true
 *         schema:
 *           type: integer
 *           example: 101
 *         description: "The ID of the offer to delete."
 *       - in: header
 *         name: Authorization
 *         required: true
 *         schema:
 *           type: string
 *           example: "Bearer <your-token-here>"
 *         description: "Bearer token for authentication."
 *       - in: header
 *         name: Accept-Language
 *         required: true
 *         schema:
 *           type: string
 *           example: "en"
 *         description: "Language preference for the request, set forcefully to 'en'."
 *     responses:
 *       200:
 *         description: "Offer deleted successfully."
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
 *                   example: "Offer deleted successfully."
 *       400:
 *         description: "Invalid request data."
 *       404:
 *         description: "Offer not found."
 *       500:
 *         description: "Internal server error."
 */

/**
 * @swagger
 * /api/v1/plan/plans:
 *   patch:
 *     tags:
 *       - "Offer"
 *     summary: "Update an existing offer"
 *     description: "API to update details of an existing offer. Authorization is required."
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               planId:
 *                 type: integer
 *                 example: 101
 *               pageTitle:
 *                 type: string
 *                 example: "Save now and get up to 10% off your next booking!"
 *               everyTimeDeposit:
 *                 type: string
 *                 example: "150"
 *               everyDepositEarn:
 *                 type: string
 *                 example: "6"
 *               offerEarning:
 *                 type: string
 *                 example: "10"
 *               offOnRecurring:
 *                 type: string
 *                 example: "4"
 *               promoPicture:
 *                 type: string
 *                 format: binary
 *               thumbNail:
 *                 type: string
 *                 format: binary
 *               demoVideo:
 *                 type: string
 *                 format: binary
 *               merchantId:
 *                 type: integer
 *                 example: 20
 *               price:
 *                 type: number
 *                 format: float
 *                 example: 12000
 *     responses:
 *       200:
 *         description: "Offer updated successfully."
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
 *                   example: "Offer updated successfully."
 *                 data:
 *                   type: object
 *                   properties:
 *                     planId:
 *                       type: integer
 *                       example: 101
 *                     pageTitle:
 *                       type: string
 *                       example: "Save now and get up to 10% off your next booking!"
 *                     everyTimeDeposit:
 *                       type: string
 *                       example: "150"
 *                     everyDepositEarn:
 *                       type: string
 *                       example: "6"
 *                     offerEarning:
 *                       type: string
 *                       example: "10"
 *                     offOnRecurring:
 *                       type: string
 *                       example: "4"
 *                     price:
 *                       type: number
 *                       format: float
 *                       example: 12000
 *       400:
 *         description: "Invalid request data."
 *       404:
 *         description: "Offer not found."
 *       500:
 *         description: "Internal server error."
 */
