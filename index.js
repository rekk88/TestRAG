const express = require('express');
const weaviate = require('weaviate-ts-client').default;
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Weaviate client
const client = weaviate.client({
  scheme: 'http',
  host: 'localhost:8080',
});

// Middleware
app.use(express.json());

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Weviate API',
      version: '1.0.0',
      description: 'REST API for interacting with Weaviate vector database',
      contact: {
        name: 'Weviate API Support'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      }
    ],
    components: {
      schemas: {
        Object: {
          type: 'object',
          properties: {
            className: {
              type: 'string',
              description: 'The class name for the object',
              example: 'Article'
            },
            properties: {
              type: 'object',
              description: 'Properties of the object',
              example: {
                title: 'My Article Title',
                content: 'This is the content of my article'
              }
            }
          },
          required: ['className', 'properties']
        },
        SearchRequest: {
          type: 'object',
          properties: {
            className: {
              type: 'string',
              description: 'The class name to search in',
              example: 'Article'
            },
            query: {
              type: 'string',
              description: 'Search query text',
              example: 'vector databases'
            },
            limit: {
              type: 'integer',
              description: 'Maximum number of results to return',
              example: 5,
              default: 5
            }
          },
          required: ['className', 'query']
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Whether the request was successful'
            },
            data: {
              type: 'object',
              description: 'Response data'
            },
            message: {
              type: 'string',
              description: 'Response message'
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            },
            details: {
              type: 'string',
              description: 'Detailed error information'
            }
          }
        }
      }
    }
  },
  apis: ['./index.js'] // Path to the API files
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Weviate API Documentation'
}));

/**
 * @swagger
 * /:
 *   get:
 *     summary: Welcome endpoint
 *     description: Returns a welcome message and server status
 *     tags: [General]
 *     responses:
 *       200:
 *         description: Welcome message
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Welcome to Weviate!
 *                 status:
 *                   type: string
 *                   example: running
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Weviate!',
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns the health status of the application
 *     tags: [General]
 *     responses:
 *       200:
 *         description: Application is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: healthy
 *                 uptime:
 *                   type: number
 *                   description: Server uptime in seconds
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Weaviate API endpoints

/**
 * @swagger
 * /api/objects:
 *   post:
 *     summary: Create a new object in Weaviate
 *     description: Adds a new object to the specified class in the Weaviate vector database
 *     tags: [Objects]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Object'
 *           example:
 *             className: "Article"
 *             properties:
 *               title: "Introduction to Vector Databases"
 *               content: "Vector databases are specialized databases designed to store and query high-dimensional vectors efficiently."
 *     responses:
 *       200:
 *         description: Object created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request - missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
app.post('/api/objects', async (req, res) => {
  try {
    const { className, properties } = req.body;
    
    if (!className || !properties) {
      return res.status(400).json({ 
        error: 'className and properties are required' 
      });
    }

    const result = await client.data
      .creator()
      .withClassName(className)
      .withProperties(properties)
      .do();

    res.json({
      success: true,
      data: result,
      message: 'Object created successfully'
    });
  } catch (error) {
    console.error('Error creating object:', error);
    res.status(500).json({ 
      error: 'Failed to create object',
      details: error.message 
    });
  }
});

/**
 * @swagger
 * /api/objects/{className}:
 *   get:
 *     summary: Retrieve objects from a class
 *     description: Gets all objects from the specified class in Weaviate
 *     tags: [Objects]
 *     parameters:
 *       - in: path
 *         name: className
 *         required: true
 *         schema:
 *           type: string
 *         description: The class name to retrieve objects from
 *         example: Article
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Maximum number of objects to return
 *     responses:
 *       200:
 *         description: Objects retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
app.get('/api/objects/:className', async (req, res) => {
  try {
    const { className } = req.params;
    const { limit = 10 } = req.query;

    const result = await client.graphql
      .get()
      .withClassName(className)
      .withFields('_additional { id } title content')
      .withLimit(parseInt(limit))
      .do();

    res.json({
      success: true,
      data: result.data.Get[className] || [],
      message: `Retrieved objects from ${className}`
    });
  } catch (error) {
    console.error('Error fetching objects:', error);
    res.status(500).json({ 
      error: 'Failed to fetch objects',
      details: error.message 
    });
  }
});

/**
 * @swagger
 * /api/search:
 *   post:
 *     summary: Search objects using vector similarity
 *     description: Performs semantic search on objects in the specified class using vector similarity
 *     tags: [Search]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SearchRequest'
 *           example:
 *             className: "Article"
 *             query: "vector databases"
 *             limit: 5
 *     responses:
 *       200:
 *         description: Search completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request - missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
app.post('/api/search', async (req, res) => {
  try {
    const { className, query, limit = 5 } = req.body;
    
    if (!className || !query) {
      return res.status(400).json({ 
        error: 'className and query are required' 
      });
    }

    // Use vector similarity search with nearText (now that we have text2vec-transformers)
    const result = await client.graphql
      .get()
      .withClassName(className)
      .withFields('title content _additional { id distance }')
      .withNearText({ concepts: [query] })
      .withLimit(parseInt(limit))
      .do();

    res.json({
      success: true,
      data: result.data.Get[className] || [],
      message: `Vector similarity search results for: ${query}`
    });
  } catch (error) {
    console.error('Error searching objects:', error);
    res.status(500).json({ 
      error: 'Failed to search objects',
      details: error.message 
    });
  }
});

/**
 * @swagger
 * /api/weaviate/info:
 *   get:
 *     summary: Get Weaviate cluster information
 *     description: Retrieves information about the Weaviate cluster including modules and configuration
 *     tags: [Weaviate]
 *     responses:
 *       200:
 *         description: Weaviate cluster information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
app.get('/api/weaviate/info', async (req, res) => {
  try {
    const result = await client.misc.metaGetter().do();
    res.json({
      success: true,
      data: result,
      message: 'Weaviate cluster information'
    });
  } catch (error) {
    console.error('Error fetching Weaviate info:', error);
    res.status(500).json({ 
      error: 'Failed to fetch Weaviate info',
      details: error.message 
    });
  }
});

/**
 * @swagger
 * /api/objects:
 *   get:
 *     summary: Get all objects from all classes
 *     description: Retrieves all objects from all classes in the Weaviate database
 *     tags: [Objects]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Maximum number of objects to return per class
 *     responses:
 *       200:
 *         description: All objects retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   description: Object containing all classes and their objects
 *                 message:
 *                   type: string
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
app.get('/api/objects', async (req, res) => {
  try {
    const { limit = 100 } = req.query;
    
    // First, get all schema classes
    const schema = await client.schema.getter().do();
    const classes = schema.classes || [];
    
    const allObjects = {};
    
    // Get objects from each class
    for (const classInfo of classes) {
      const className = classInfo.class;
      try {
        // Get all properties from the schema for this class
        const properties = classInfo.properties || [];
        const propertyFields = properties.map(prop => prop.name).join(' ');
        const fields = propertyFields ? `${propertyFields} _additional { id }` : '_additional { id }';
        
        const result = await client.graphql
          .get()
          .withClassName(className)
          .withFields(fields)
          .withLimit(parseInt(limit))
          .do();
        
        allObjects[className] = result.data.Get[className] || [];
      } catch (classError) {
        console.warn(`Error fetching objects from class ${className}:`, classError.message);
        allObjects[className] = [];
      }
    }
    
    res.json({
      success: true,
      data: allObjects,
      message: `Retrieved objects from ${classes.length} classes`
    });
  } catch (error) {
    console.error('Error fetching all objects:', error);
    res.status(500).json({ 
      error: 'Failed to fetch all objects',
      details: error.message 
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});

