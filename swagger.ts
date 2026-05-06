import swaggerJsdoc from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'SNBLA Backend',
    version: '1.0.0',
    description: 'API documentation for the SNBLA Save now buy later',
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT', // Optional, for documentation purposes
      },
    },
  },
  security: [
    {
      bearerAuth: [], // Apply bearer authentication globally
    },
  ],
  parameters: {
    AcceptLanguage: {
      name: 'Accept-Language',
      in: 'header',
      description: 'Language preference for the request',
      required: false,
      schema: {
        type: 'string',
        default: 'en', // Default value for language is set to 'en'
      },
    },
  },
};

const options = {
  swaggerDefinition,
  apis: ['./swagger/*.ts', './routes/*.ts'], // Path to the API routes in your Node.js application
};

const swaggerDoc = swaggerJsdoc(options);

// Use 'export default' instead of 'export =' to comply with ECMAScript modules
export default swaggerDoc;
