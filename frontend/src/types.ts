export interface Order {
    id: string;
    total: string;
    discountAmount: string;
    finalPrice: string;
    status: OrderStatus;
    createdAt: string;
    discountCode?: string;
    logs?: OrderLog[];
    items?: OrderItem[];
}

export interface OrderItem {
    id: string;
    productName: string;
    quantity: number;
    price: string;
}

export interface OrderLog {
    id: string;
    action: string;
    details: any;
    timestamp: string;
}

export enum OrderStatus {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    PREPARING = 'PREPARING',
    READY = 'READY',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

export interface SalesReport {
    totalRevenue: string;
    totalOrders: number;
    averageOrderValue: string;
    totalDiscounts: string;
}

export interface PopularItem {
    productName: string;
    totalQuantity: number;
    totalRevenue: string;
}

export interface Product {
    id: string;
    name: string;
    price: string;
    isAvailable: boolean;
    createdAt: string;
    updatedAt: string;
}

