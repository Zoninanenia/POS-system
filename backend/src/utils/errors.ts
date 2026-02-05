export class AppError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public code: string,
        public details?: any
    ) {
        super(message);
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export class ValidationError extends AppError {
    constructor(message: string, details?: any) {
        super(400, message, 'VALIDATION_ERROR', details);
    }
}

export class NotFoundError extends AppError {
    constructor(resource: string) {
        super(404, `${resource} not found`, 'NOT_FOUND');
    }
}

export class BusinessLogicError extends AppError {
    constructor(message: string, code = 'BUSINESS_RULE_VIOLATION') {
        super(400, message, code);
    }
}
