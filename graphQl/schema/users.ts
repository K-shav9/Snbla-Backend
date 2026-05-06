const typeDefs = `
  type User {
    id: ID!
    name: String!
    email: String!
    roleId: Int!
    createdAt: String!
    updatedAt: String!
  }

  type Pagination {
    totalItems: Int!
    totalPages: Int!
    currentPage: Int!
    pageSize: Int!
  }

  type UserResult {
    data: [User!]!
    pagination: Pagination!
  }

  input UserQueryInput {
    page: Int = 1
    limit: Int = 10
    sort: String = "createdAt"
    order: String = "DESC"
    roleId: Int = 3
    search: String
    searchFields: [String!]
  }

  type AuthPayload {
    token: String!
    user: User
  }

  type Mutation {
    registerUser(username: String!, email: String!, password: String!): AuthPayload
    loginUser(email: String!, password: String!): AuthPayload
    changePassword(newPassword: String!): Boolean
    logoutUser: Boolean
  }

  type Query {
    getUsers: [User!]
    myProfile: User
    getUserMerchant(query: UserQueryInput): UserResult!
  }
`;

export { typeDefs };
