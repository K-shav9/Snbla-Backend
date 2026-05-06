import { makeExecutableSchema } from '@graphql-tools/schema';
import { IResolvers } from '@graphql-tools/utils';
import { Op } from 'sequelize';
import { db } from '../../models'; // Import your Sequelize models
import { typeDefs } from './users';

// Resolvers
const resolvers: IResolvers = {
  Query: {
    getUsers: async (_, __, { dataSources }) => {
      return dataSources.userAPI.getAllUsers();
    },
    myProfile: async (_, __, { user, dataSources }) => {
      if (!user) {
        throw new Error('Unauthorized');
      }
      return dataSources.userAPI.myProfile(user);
    },
    getUserMerchant: async (_, { query }: any) => {
      const {
        page = 1,
        limit = 10,
        sort = 'createdAt',
        order = 'DESC',
        roleId = 3,
        search = '',
        searchFields = [],
      } = query;

      const where: any = { roleId };

      if (search && searchFields.length > 0) {
        where[Op.or] = searchFields.map((field: string) => ({
          [field]: { [Op.like]: `%${search}%` },
        }));
      }

      const offset = (page - 1) * limit;

      const result = await db.User.findAndCountAll({
        where,
        attributes: { exclude: ['password'] },
        limit,
        offset,
        order: [[sort, order.toUpperCase()]],
      });

      console.log("result ::::::::::", where, result)
      return {
        data: result.rows,
        pagination: {
          totalItems: result.count,
          totalPages: Math.ceil(result.count / limit),
          currentPage: page,
          pageSize: limit,
        },
      };
    },
  },

  Mutation: {
    registerUser: async (_, { username, email, password }, { dataSources }) => {
      return dataSources.authAPI.register({ username, email, password });
    },
    loginUser: async (_, { email, password }, { dataSources }) => {
      return dataSources.authAPI.login({ email, password });
    },
    changePassword: async (_, { newPassword }, { dataSources, user }) => {
      if (!user) {
        throw new Error('Unauthorized');
      }
      return dataSources.authAPI.changePassword(user.id, newPassword);
    },
    logoutUser: async (_, __, { dataSources }) => {
      return dataSources.authAPI.logout();
    },
  },
};

// Create Executable Schema
const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});

export default schema;
