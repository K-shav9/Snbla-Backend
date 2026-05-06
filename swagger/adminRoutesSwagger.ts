/**
 * @swagger
 * /api/v1/admin/activate-merchant/{id}:
 *  patch:
 *   tags: ["Admin"]
 *   summary: Add, update or activate a merchant
 *   description: API for admins to update or activate a merchant who requested from the landing page or was added through the admin panel.
 *   consumes:
 *     - application/json
 *   security:
 *     - bearerAuth: []
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: integer
 *         example: 1
 *       description: The ID of the merchant to be updated or activated.
 *     - in: header
 *       name: Accept-Language
 *       required: false
 *       schema:
 *         type: string
 *         example: en
 *       description: Language preference for the response.
 *     - in: header
 *       name: Authorization
 *       required: true
 *       schema:
 *         type: string
 *         example: "Bearer <your-token-here>"
 *       description: Bearer token for authentication.
 *     - in: body
 *       name: Merchant Details
 *       required: true
 *       description: The details to update or activate the merchant.
 *       schema:
 *         type: object
 *         required:
 *           - fullName
 *           - firstName
 *           - businessName
 *           - lastName
 *           - mobileNumber
 *           - whichBestDescribesYou
 *           - isActive
 *         properties:
 *           fullName:
 *             type: string
 *             example: "Test Merchant"
 *           firstName:
 *             type: string
 *             example: "Test First Name"
 *           lastName:
 *             type: string
 *             example: "Test Last Name"
 *           businessName:
 *             type: string
 *             example: "Test Business Name"
 *           mobileNumber:
 *             type: string
 *             example: "9876543210"
 *           whichBestDescribesYou:
 *             type: string
 *             example: "Merchant"
 *           description:
 *             type: string
 *             example: "This is a test description for merchant activation."
 *           isActive:
 *             type: boolean
 *             example: true
 *             description: Set to `true` to activate the merchant.
 *           commercialRegistrationNumber:
 *             type: string
 *             example: "testRegNumber12345"
 *             description: The commercial registration number of the merchant.
 *   responses:
 *     200:
 *       description: Merchant updated or activated successfully.
 *     400:
 *       description: Invalid request data.
 *     404:
 *       description: Merchant not found.
 *     500:
 *       description: Internal server error.
 */

/**
 * @swagger
 * /api/v1/admin/update-merchant-key:
 *  patch:
 *   tags: ["Admin"]
 *   summary: Update merchant key
 *   description: API for an admin to update the key for a merchant.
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
 *       description: Bearer token for admin authentication.
 *     - in: header
 *       name: Accept-Language
 *       required: false
 *       schema:
 *         type: string
 *         example: en
 *       description: Language preference for the response.
 *     - in: body
 *       name: Merchant Key Update
 *       required: false
 *       description: The updated details for the merchant key.
 *       schema:
 *         type: object
 *         properties:
 *           merchantId:
 *             type: integer
 *             example: 101
 *           newKey:
 *             type: string
 *             example: "new-merchant-key-test123"
 *   responses:
 *     200:
 *       description: Merchant key updated successfully.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: "Merchant key updated successfully."
 *     400:
 *       description: Invalid request data.
 *     401:
 *       description: Unauthorized access.
 *     404:
 *       description: Merchant not found.
 *     500:
 *       description: Internal server error.
 */

/**
 * @swagger
 * /api/v1/admin/update-user/{userId}:
 *  patch:
 *   tags: ["Admin"]
 *   summary: Update user details
 *   description: API for an admin to update the details of a user.
 *   consumes:
 *     - application/json
 *   security:
 *     - bearerAuth: []
 *   parameters:
 *     - in: path
 *       name: userId
 *       required: true
 *       schema:
 *         type: integer
 *         example: 48
 *       description: ID of the user to be updated.
 *     - in: header
 *       name: Authorization
 *       required: true
 *       schema:
 *         type: string
 *         example: "Bearer <your-token-here>"
 *       description: Bearer token for admin authentication.
 *     - in: header
 *       name: Cookie
 *       required: false
 *       schema:
 *         type: string
 *         example: i18next=en
 *       description: Language preference for the request.
 *     - in: body
 *       name: User Update
 *       required: true
 *       description: The updated details for the user.
 *       schema:
 *         type: object
 *         required:
 *           - name
 *           - contactName
 *           - email
 *           - address
 *         properties:
 *           name:
 *             type: string
 *             example: "Test User"
 *           contactName:
 *             type: string
 *             example: "Test Contact Name"
 *           email:
 *             type: string
 *             example: "testuser@yopmail.com"
 *           address:
 *             type: string
 *             example: "123 Test St"
 *   responses:
 *     200:
 *       description: User updated successfully.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: "User details updated successfully."
 *     400:
 *       description: Invalid request data.
 *     401:
 *       description: Unauthorized access.
 *     404:
 *       description: User not found.
 *     500:
 *       description: Internal server error.
 */
