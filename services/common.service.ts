import { db } from '../models';
import { Op } from 'sequelize';
import { Parser } from "json2csv"; 

const dynamicQueryService = async (model:any, { where = {}, include = [], page = 1, limit = 10, sort = 'createdAt', order = 'DESC', search = '', searchFields = [], attributes = null }: any) => {
    if (search && searchFields.length) {
      where[Op.or] = searchFields.map((field:any) => ({ [field]: { [Op.like]: `%${search}%` } }));
    }
  
    const offset = (page - 1) * limit;
    const result = await model.findAndCountAll({
      where,
      attributes,
      include,
      limit: limit,
      offset,
      order: [[sort, order.toUpperCase()]],
    });
  
    return {
      data: result.rows,
      pagination: {
        totalItems: result.count,
        totalPages: Math.ceil(result.count / limit),
        currentPage: page,
        pageSize: limit,
      }
    };
  };

  const dynamicQueryGetMerchantService = async (
    model: any, 
    { 
      where = {}, 
      include = [], 
      page = 1, 
      limit = 10, 
      sort = 'createdAt', 
      order = 'DESC', 
      search = '', 
      searchFields = [], 
      attributes = null 
    }: any
  ) => {
  
    // Ensure order is always a string and default to 'DESC'
    const orderStr = typeof order === 'string' ? order.toUpperCase() : 'DESC';
  
    // Handle search query dynamically
    if (search && searchFields.length) {
      where[Op.or] = searchFields.map((field: string) => ({
        [field]: { [Op.iLike || Op.like]: `%${search}%` } // Use `ILIKE` for case-insensitive search (PostgreSQL)
      }));
    }
  
    const offset = (page - 1) * limit;
  
    // Validate sort field dynamically
    const modelAttributes = Object.keys(model.rawAttributes);
    const validSortFields = [...modelAttributes, 'merchant.businessName', 'plan.pageTitle']; // Include nested fields
    if (!validSortFields.includes(sort)) {
      sort = 'createdAt'; // Default sort field
    }
  
    // Handle nested sorting dynamically
    let orderClause: any = [[sort, orderStr]];
    if (sort.includes('.')) {
      const [relation, field] = sort.split('.');
      orderClause = [[{ model: db[relation], as: relation }, field, orderStr]];
    }
  
    // Validate order value
    const validOrders = ['ASC', 'DESC'];
    const finalOrder = validOrders.includes(orderStr) ? orderStr : 'DESC';
  
    const result = await model.findAndCountAll({
      where,
      attributes,
      include,
      limit,
      offset,
      order: orderClause,
    });
  
    return {
      data: result.rows,
      pagination: {
        totalItems: result.count,
        totalPages: Math.ceil(result.count / limit),
        currentPage: page,
        pageSize: limit,
      }
    };
  };
  

  const dynamicQueryGetUserService = async (model: any, { where = {}, include = [], page = 1, limit = 10, sort = 'createdAt', order = 'DESC', search = '', searchFields = [], attributes = null }: any) => {
    if (search && searchFields.length) {
      // Dynamically build search query for multiple fields
      where[Op.or] = searchFields.map((field: string) => ({
        [field]: { [Op.like]: `%${search}%` }
      }));
    }
  

    const offset = (page - 1) * limit;
  
    // Ensure that sort is a valid field for the model
    const validSortFields = ['createdAt', 'discount', 'name', 'merchant.businessName', 'plan.name']; // Add all valid sort fields here based on your model
    if (!validSortFields.includes(sort)) {
      sort = 'createdAt'; // Fallback to 'createdAt' if the provided sort field is not valid
    }
  
    // Ensure order is either 'ASC' or 'DESC'
    const validOrders = ['ASC', 'DESC'];
    if (typeof order=== 'string' && !validOrders.includes(order.toUpperCase())) {
      order = 'DESC'; // Default to DESC if order is invalid
    }
  
    const result = await model.findAndCountAll({
      where,
      attributes,
      include,
      limit: limit,
      offset,
      order: [[sort, order.toUpperCase()]],
    });

    return {
      data: result.rows,
      pagination: {
        totalItems: result.count,
        totalPages: Math.ceil(result.count / limit),
        currentPage: page,
        pageSize: limit,
      }
    };
  };


  /**
 * Dynamically exports data for a given model based on the provided date range and format.
 * 
 * @param {any} model - The Sequelize model from which data should be exported.
 * @param {Object} options - Options for filtering and formatting the exported data.
 * @param {string} [options.startDate] - The start date for filtering records (ISO format).
 * @param {string} [options.endDate] - The end date for filtering records (ISO format).
 * @param {number} [options.limit=100] - The maximum number of records to retrieve.
 * @param {string[]} [options.attributes=null] - Specific attributes to retrieve from the model.
 * @param {("json" | "csv")} [options.format="json"] - The desired export format (JSON or CSV).
 * 
 * @returns {Promise<{ success: boolean, format: string, data?: any, csvData?: string, totalCount?: number, message?: string }>} 
 * Returns the exported data or CSV string along with total record count.
 * 
 * @throws {Error} If an error occurs during data retrieval or conversion.
 * 
 * @example
 * // Example usage:
 * const exportData = await dynamicExportService(UserModel, {
 *   startDate: "2024-01-01",
 *   endDate: "2024-01-31",
 *   limit: 50,
 *   attributes: ["id", "name", "email"],
 *   format: "csv"
 * });
 * console.log(exportData);
 */
  export const dynamicExportService = async (
    model: any,
    {
      startDate,
      endDate,
      limit = 100,
      attributes = null,
      whereSearch = {},
      format = "json",
      exclude = [],
      merchantAlias = "merchants",
    }: any
  ) => {
    try {
      const where: any = whereSearch;

      // Apply date range filter if provided
      if (startDate && endDate) {
        where.createdAt = {
          [Op.between]: [new Date(startDate), new Date(endDate)],
        };
      } else if (startDate) {
        where.createdAt = { [Op.gte]: new Date(startDate) };
      } else if (endDate) {
        where.createdAt = { [Op.lte]: new Date(endDate) };
      }

      // Fetch count of total matching records
      const totalCount = await model.count({
        where: whereSearch, // Ensure whereSearch is properly defined
        include: [
          { model: db?.User, as: "user" }, // Ensure the alias matches your Sequelize association
          { model: db?.Merchant, as: merchantAlias },
        ],
      });

      // Fetch data
      const result = await model.findAll({
        where,
        attributes: {
          exclude: exclude, // Exclude specific fields
        },
        limit,
        include: [
          { model: db?.User, as: "user", attributes: ["id", "name", "email"] },
          {
            model: db?.Merchant,
            as: merchantAlias,
            attributes: ["id", "businessName"],
          },
        ],
        order: [["createdAt", "DESC"]],
        raw: true, // Returns plain JSON objects
      });

      if (format === "csv") {
        // Define CSV fields
        const fields = attributes || Object.keys(result[0] || {});
        const parser = new Parser({ fields });
        const csvData = parser.parse(result); // Convert to CSV format

        // Return CSV along with count
        return { success: true, format: "csv", csvData, totalCount };
      }

      const returnedCount = result.length;
      // Return JSON response along with count
      return {
        success: true,
        format: "json",
        data: result,
        totalCount,
        returnedCount,
        message: "Success",
      };
    } catch (error) {
      console.error("Error exporting data:", error);
      return { success: false, message: "Export failed" };
    }
  };

const getMasterSetting = async()=> {
  const referrerBonus:any = await db?.Settings?.findOne({where: {label: 'referrer_bonus'}})
  const welcomeBonus:any = await db?.Settings?.findOne({where: {label: 'welcome_bonus'}})

  return {
    referrerBonus: referrerBonus?.value,
    welcomeBonus: welcomeBonus?.value
  }
}


const convertDurationToDays = (duration:string) => {
  // Implement your logic here to convert duration to days
  // For example, if duration is '1 month', return 30
  if (duration === '1 month') return 30;
  if (duration === '1 week') return 7;
  if (duration === '1 year') return 365;
  // Add more conversions as needed
  throw new Error("Invalid duration format");
};

export {
  dynamicQueryService,
  convertDurationToDays,
  dynamicQueryGetUserService,
  dynamicQueryGetMerchantService,
  getMasterSetting
}