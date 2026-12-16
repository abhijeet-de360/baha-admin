export type CartStatus = 'Pending' | 'Reminder Sent' | 'Recovered' | 'Expired'
export type CheckoutStep = 'Cart View' | 'Contact Info' | 'Shipping Details' | 'Payment Step'

export interface AbandonedCartItem {
  id: string
  productId?: string
  name: string
  image: string
  color: string
  colorHex?: string
  size: string
  price: number
  quantity: number
}

export interface AbandonedCart {
  id: string
  cartNumber: string
  customer: {
    id?: string
    name: string
    email: string
    phone: string
    avatar?: string
    isRegistered?: boolean
    group?: 'Regular' | 'VIP' | 'New' | 'Guest'
  }
  items: AbandonedCartItem[]
  totalAmount: number
  totalItems?: number
  checkoutStep?: CheckoutStep
  status?: CartStatus
  abandonedAt?: string
  createdAt: string
  lastNotifiedAt?: string
  recoveryAttempts?: number
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded'
export type PaymentMethod = 'Credit Card' | 'PayPal' | 'Apple Pay' | 'Cash on Delivery'

export interface OrderItem {
  id: string
  productName: string
  color: string
  colorHex: string
  size: string
  quantity: number
  unitPrice: number
  image: string
}

export interface CustomerInfo {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
}

export interface ShippingAddress {
  street: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface Order {
  id: string
  orderNumber: string
  customer: CustomerInfo
  shippingAddress: ShippingAddress
  items: OrderItem[]
  subtotal: number
  shippingFee: number
  tax: number
  discount: number
  totalAmount: number
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod
  trackingNumber?: string
  notes?: string
  createdAt: string
  updatedAt: string
  user?: {
    _id?: string
    name?: string
    email?: string
    phone?: string
  }
  customerName?: string
  customerEmail?: string
}

export type CustomerStatus = 'Active' | 'VIP' | 'Inactive' | 'Blocked'
export type CustomerGroup = 'Regular' | 'VIP' | 'Wholesale' | 'New'

export interface CustomerAddress {
  street: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  status: CustomerStatus
  group: CustomerGroup
  totalOrders: number
  totalSpent: number
  lastOrderDate: string
  address: CustomerAddress
  notes?: string
  createdAt: string
}

export interface Product {
  id: string
  title: string
  slug: string
  description: string
  category: string
  regularPrice: number
  salePrice?: number
  sku: string
  stockQuantity: number
  lowStockThreshold: number
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock'
  sizes: string[]
  images: string[]
  primaryImageIndex: number
  status: 'Active' | 'Inactive'
  createdAt: string
  featured?: boolean
  color?: string
  colors?: string[]
  fabric?: string
  gender?: 'Boys' | 'Girls' | 'Unisex' | 'Babies'
  ageGroup?: string
  careInstructions?: string
  tags?: string[]
  newArrival?: boolean
  bestSeller?: boolean
}

export interface Coupon {
  id: string
  code: string
  description: string
  discountType: 'percentage' | 'fixed' | 'free_shipping'
  discountValue: number
  minSpend: number
  maxDiscount?: number
  usageLimit: number | null
  usedCount: number
  perCustomerLimit: number
  startDate: string
  endDate: string
  status: 'Active' | 'Scheduled' | 'Expired' | 'Draft'
  applicableCategories?: string[]
}

export type TargetAudience = 'All Users' | 'VIP Customers' | 'New Users' | 'Wholesale Buyers'
export type NotificationType = 'Promotional' | 'System Alert' | 'Discount Offer' | 'Product Drop'
export type NotificationStatus = 'Sent' | 'Scheduled' | 'Draft'

export interface NotificationItem {
  id: string
  title: string
  body: string
  targetAudience: TargetAudience
  type: NotificationType
  status: NotificationStatus
  sentAt?: string
  scheduledFor?: string
  recipientsCount: number
  openRate: number
  actionUrl?: string
  promoCode?: string
  image?: string
  createdAt: string
}

export interface ProductColor {
  id: string
  name: string
  hexCode: string
  status: 'Active' | 'Inactive'
  createdAt: string
}
