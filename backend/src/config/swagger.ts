import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'POS System API',
            version: '1.0.0',
            description: 'API documentation for the POS System Backend',
            contact: {
                name: 'Developer',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Local server',
            },
        ],
        components: {
            schemas: {
                Product: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        name: { type: 'string' },
                        price: { type: 'number', format: 'float' },
                        isAvailable: { type: 'boolean' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                Order: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        total: { type: 'number' },
                        discountAmount: { type: 'number' },
                        finalPrice: { type: 'number' },
                        status: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'] },
                        items: { type: 'array', items: { $ref: '#/components/schemas/OrderItem' } },
                    },
                },
                OrderItem: {
                    type: 'object',
                    properties: {
                        productName: { type: 'string' },
                        quantity: { type: 'integer' },
                        price: { type: 'number' },
                    },
                },
            },
        },
    },
    apis: ['./src/modules/**/*.routes.ts'], // Path to the API docs
};

export const swaggerSpec = swaggerJsdoc(options);
