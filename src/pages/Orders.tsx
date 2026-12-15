import { useMemo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@/store/store'
import { getAllOrders } from '@/store/orderSlice'
import {
  ShoppingBag,
  CheckCircle2,
  Truck,
  IndianRupee,
  Loader2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { type Order } from '@/data/mockOrders'
import OrdersTable from '@/components/OrdersTable/OrdersTable'

const toTitle = (val: string, fallback: string) =>
  val ? val.charAt(0).toUpperCase() + val.slice(1) : fallback

export default function Orders() {
  const dispatch = useDispatch<AppDispatch>()
  const { orders: rawOrders, status: orderStatus } = useSelector(
    (state: RootState) => state.order
  )
  const isLoading = orderStatus === 'loading' && rawOrders.length === 0

  useEffect(() => {
    dispatch(getAllOrders())
  }, [dispatch])

  const orders: Order[] = useMemo(() => {
    return (rawOrders || []).map((o: any) => {
      const addr = o.shippingAddress || {}
      const items = (o.items || []).map((item: any, idx: number) => {
        const p = item.product || {}
        const firstOpt = p?.variants?.[0]?.options?.[0]
        const price = Number(firstOpt?.discountPrice ?? firstOpt?.price ?? 0)
        return {
          id: String(p._id || item._id || idx),
          name: p.name || 'Product',
          productName: p.name || 'Product',
          image: p?.variants?.[0]?.images?.[0]?.imageUrl || '',
          size: firstOpt?.size?.name || 'Free Size',
          color: p?.variants?.[0]?.color?.name || '',
          quantity: Number(item.quantity ?? 1),
          price,
          unitPrice: price,
        }
      })
      return {
        id: o._id,
        orderNumber: o.orderNumber || o._id,
        customer: {
          name: o.customerName || o.user?.name || addr.name || 'Customer',
          email: o.customerEmail || o.user?.email || '',
          phone: o.customerPhone || o.user?.phone || addr.phone || '',
          avatar: o.user?.image || '',
        },
        shippingAddress: {
          street: [addr.addressLine1, addr.addressLine2].filter(Boolean).join(', '),
          city: addr.city || '',
          state: addr.state || '',
          pincode: addr.pinCode || '',
        },
        items,
        subtotal: Number(o.subtotal ?? 0),
        deliveryFee: Number(o.deliveryFee ?? 0),
        shippingFee: Number(o.deliveryFee ?? 0),
        tax: 0,
        discountAmount: Number(o.couponDiscount ?? 0),
        totalAmount: Number(o.totalAmount ?? 0),
        paymentMethod:
          o.paymentMethod === 'cashOnDelivery' || o.paymentMethod === 'cod'
            ? 'COD'
            : 'Online',
        paymentStatus: toTitle(o.paymentStatus, 'Pending') as Order['paymentStatus'],
        orderStatus: toTitle(o.orderStatus, 'Processing') as Order['orderStatus'],
        createdAt: o.createdAt || new Date().toISOString(),
      } as Order
    })
  }, [rawOrders])

  // KPI Metrics
  const metrics = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.totalAmount, 0)
    const totalOrders = orders.length
    const activeOrders = orders.filter(
      (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Processing' || o.orderStatus === 'Shipped'
    ).length
    const deliveredOrders = orders.filter((o) => o.orderStatus === 'Delivered').length
    return { totalRevenue, totalOrders, activeOrders, deliveredOrders }
  }, [orders])

  return (
    <div className="space-y-4 max-w-full mx-auto">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5 text-foreground">
            <ShoppingBag className="h-7 w-7 text-emerald-500" /> Orders Management
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Track customer orders, manage shipping status, view payment breakdowns, and issue invoices.
          </p>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-3xl border border-border/60 bg-gradient-to-br from-emerald-500/5 via-card to-card shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Revenue</p>
              <h3 className="text-2xl font-black mt-1 text-foreground">
                ₹{metrics.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </h3>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                From paid customer orders
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <IndianRupee className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-border/60 bg-gradient-to-br from-blue-500/5 via-card to-card shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Orders</p>
              <h3 className="text-2xl font-black mt-1 text-foreground">{metrics.totalOrders}</h3>
              <p className="text-[11px] text-muted-foreground font-medium mt-1">Lifetime store orders</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
              <ShoppingBag className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-border/60 bg-gradient-to-br from-amber-500/5 via-card to-card shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">In Progress</p>
              <h3 className="text-2xl font-black mt-1 text-foreground">{metrics.activeOrders}</h3>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1">
                Pending, processing & shipped
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <Truck className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-border/60 bg-gradient-to-br from-purple-500/5 via-card to-card shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Delivered</p>
              <h3 className="text-2xl font-black mt-1 text-foreground">{metrics.deliveredOrders}</h3>
              <p className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold mt-1">
                Successfully fulfilled
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reusable Orders Table (filters + list + modals) */}
      {isLoading ? (
        <Card className="rounded-3xl border border-border/60 bg-card shadow-xs">
          <CardContent className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>Loading orders...</span>
          </CardContent>
        </Card>
      ) : (
        <OrdersTable
          orders={orders}
          onOrdersChange={() => {}}
        />
      )}
    </div>
  )
}
