import express from 'express';
import { graphqlHTTP } from 'express-graphql';
import schema from './schema/schema';
import { dataSources } from '../datasources'; // Import the dataSources function
import { jwtAuthMiddleware } from '../middleware/jwtAuth';

// Define types for the context
interface User {
  id: string;
  username: string;
  email: string;
}

interface GraphQLContext {
  user?: User;
  dataSources: ReturnType<typeof dataSources>;
}

// Create separate routers for protected and unprotected GraphQL
const graphqlRouter = express.Router();
const protectedRouter = express.Router();

graphqlRouter.use((req, res, next) => {
  console.log('Unprotected Context:', { dataSources: dataSources() }); // Properly invoke dataSources
  next();
});

// Unprotected GraphQL Route (No authentication required)
graphqlRouter.use(
  '/graphql',
  graphqlHTTP({
    schema,
    context: (): GraphQLContext => {
      const sources = dataSources(); // Properly invoke dataSources
      console.log('Unprotected Context:', sources); // Debug log
      return {
        dataSources: sources, // Pass the resolved dataSources object
      };
    },
    graphiql: true, // Enable GraphiQL interface for testing
  })
);

// Protected GraphQL Route (Authentication required)
protectedRouter.use(
  '/graphql',
  jwtAuthMiddleware(['all']), // Only users with a valid token can access
  graphqlHTTP((req: any, res: any): any => {
    const sources = dataSources(); // Properly invoke dataSources
    console.log('Protected Context:', sources); // Debug log
    return {
      schema,
      context: (): GraphQLContext => ({
        user: req.user, // Attach user data to the context
        dataSources: sources, // Pass the resolved dataSources object
      }),
      graphiql: true, // Enable GraphiQL interface for testing
    };
  })
);

// Export the routers
export { graphqlRouter, protectedRouter };
