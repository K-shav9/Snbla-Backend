const {db} = require('../config/database')

const auditMiddleware = async (req: any, res: any, next: any) => {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    const apiRoute = req.originalUrl;
    const httpMethod = req.method;
    const adminId = req.user ? req.user.id : null; // Assuming the user ID is stored in `req.user`

    // Capture previous data if updating (e.g., PUT request)
    let previousData = null;
    if (httpMethod === 'PATCH' && req.modelInstance) {
      previousData = req.modelInstance.toJSON();
    }

    // Move to next middleware/controller to process the request
    res.on('finish', async () => {
      const newData = req.body;
      // Remove sensitive fields like password
      if (newData.password) {
        delete newData.password;
      }
      // Create an audit log entry
      await db.AuditLog.create({
        route: apiRoute,
        method: httpMethod,
        previousData,
        newData,
        adminId,
      });
    });
  }

  next();
};

export default auditMiddleware;
