/**
* @swagger
* /api/v1/notification/fcm-get-notification:
*   get:
*     tags:
*       - Notification
*     summary: Get FCM notifications for the user
*     description: API to fetch Firebase Cloud Messaging (FCM) notifications for the logged-in user.
*     consumes:
*       - application/json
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
*         description: Notifications retrieved successfully.
*         content:
*           application/json:
*             schema:
*               type: array
*               items:
*                 type: object
*                 properties:
*                   id:
*                     type: integer
*                     example: 101
*                   title:
*                     type: string
*                     example: "New Message"
*                   message:
*                     type: string
*                     example: "You have a new message."
*                   createdAt:
*                     type: string
*                     format: date-time
*                     example: "2025-01-23T10:00:00Z"
*       401:
*         description: Unauthorized or invalid Bearer token.
*       500:
*         description: Internal server error.
*/