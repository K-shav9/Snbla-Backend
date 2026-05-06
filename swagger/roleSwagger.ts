/**
 * @swagger
 * /api/v1/role/register:
 *   post:
 *     tags:
 *       - Role
 *     summary: Register a new role
 *     description: API used to add a new role to the system.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "admin"
 *                 description: Name of the role to register.
 *     responses:
 *       201:
 *         description: Role registered successfully.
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
 *                   example: "Role registered successfully."
 *       400:
 *         description: Invalid request or missing parameters.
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
 *                   example: "Role.name cannot be null."
 *                 stack:
 *                   type: string
 *                   example: "SequelizeValidationError: notNull Violation: Role.name cannot be null\n    at InstanceValidator._validate..."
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
