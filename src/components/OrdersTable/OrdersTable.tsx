import { useState, useMemo } from 'react'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '@/store/store'
import { downloadOrderInvoice } from '@/store/orderSlice'
import InfiniteScroll from 'react-infinite-scroll-component'
import {
  ShoppingBag,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  AlertCircle,
  Printer,
  User,
  MapPin,
  Calendar,
  SquarePen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  type Order,
  type OrderStatus,
  type PaymentStatus,
} from '@/utils/type'
import { useNavigate } from 'react-router-dom'

// ─── Props ────────────────────────────────────────────────────────────────────

interface OrdersTableProps {
  /** The list of orders to display. */
  orders: Order[]
  /**
   * Called after a status edit so the parent can sync its own state.
   * Receives the full updated orders array (already persisted to localStorage).
   */
  onOrdersChange?: (updated: Order[]) => void
  /** When false, the filter/search panel is hidden (useful for embedded use). */
  showFilters?: boolean
  /** Placeholder text for the search input. */
  searchPlaceholder?: string
  /** Message shown when no orders match the current filters. */
  emptyMessage?: string
}

// ─── Badge helpers ─────────────────────────────────────────────────────────────

export function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case 'Delivered':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="h-3.5 w-3.5" /> Delivered
        </span>
      )
    case 'Shipped':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
          <Truck className="h-3.5 w-3.5" /> Shipped
        </span>
      )
    case 'Processing':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
          <Clock className="h-3.5 w-3.5 animate-spin" /> Processing
        </span>
      )
    case 'Pending':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
          <AlertCircle className="h-3.5 w-3.5" /> Pending
        </span>
      )
    case 'Cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
          <XCircle className="h-3.5 w-3.5" /> Cancelled
        </span>
      )
    default:
      return null
  }
}

export function getPaymentBadge(status: PaymentStatus) {
  switch (status) {
    case 'Paid':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
          Paid
        </span>
      )
    case 'Pending':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
          Pending
        </span>
      )
    case 'Refunded':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-500/15 text-slate-700 dark:text-slate-300">
          Refunded
        </span>
      )
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function OrdersTable({
  orders,
  onOrdersChange,
  showFilters = true,
  searchPlaceholder = 'Search by Order #, Customer Name, Email...',
  emptyMessage = 'No orders match your search query or selected filter options. Try resetting your search terms.',
}: OrdersTableProps) {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()

  // Filter / sort state
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [paymentFilter, setPaymentFilter] = useState<string>('All')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest')

  // Infinite scroll
  const [visibleCount, setVisibleCount] = useState(10)

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false)
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)

  // Status edit form
  const [editStatus, setEditStatus] = useState<OrderStatus>('Pending')
  const [editTrackingNumber, setEditTrackingNumber] = useState('')
  const [editNotes, setEditNotes] = useState('')

  // Derived data
  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => {
        const query = searchQuery.toLowerCase().trim()
        const matchesSearch =
          !query ||
          order.id.toLowerCase().includes(query) ||
          order.orderNumber.toLowerCase().includes(query) ||
          order.customer.name.toLowerCase().includes(query) ||
          order.customer.email.toLowerCase().includes(query) ||
          order.items.some((i) => i.productName.toLowerCase().includes(query))

        const matchesStatus = statusFilter === 'All' || order.orderStatus === statusFilter
        const matchesPayment = paymentFilter === 'All' || order.paymentStatus === paymentFilter
        return matchesSearch && matchesStatus && matchesPayment
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        if (sortBy === 'highest') return b.totalAmount - a.totalAmount
        if (sortBy === 'lowest') return a.totalAmount - b.totalAmount
        return 0
      })
  }, [orders, searchQuery, statusFilter, paymentFilter, sortBy])

  const displayedOrders = useMemo(
    () => filteredOrders.slice(0, visibleCount),
    [filteredOrders, visibleCount],
  )

  const fetchMoreOrders = () => {
    if (visibleCount < filteredOrders.length) setVisibleCount((prev) => prev + 10)
  }

  const resetFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setPaymentFilter('All')
  }

  // Handlers
  const handleOpenStatusEdit = (order: Order) => {
    setSelectedOrder(order)
    setEditStatus(order.orderStatus)
    setEditTrackingNumber(order.trackingNumber || '')
    setEditNotes(order.notes || '')
    setIsStatusModalOpen(true)
  }

  const handleSaveStatus = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedOrder) return
    const updatedList = orders.map((o) =>
      o.id === selectedOrder.id
        ? { ...o, orderStatus: editStatus, trackingNumber: editTrackingNumber, notes: editNotes, updatedAt: new Date().toISOString() }
        : o,
    )
    onOrdersChange?.(updatedList)
    setIsStatusModalOpen(false)
  }

  const handleOpenInvoice = (order: Order) => {
    dispatch(downloadOrderInvoice(order.orderNumber))
  }

  return (
    <div className="space-y-4">
      {/* Filter & Search Panel */}
      {showFilters && (
        <Card className="rounded-3xl border border-border bg-card shadow-sm">
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 rounded-2xl text-xs bg-muted/30 border-border focus-visible:ring-1"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-10 px-3 rounded-2xl border border-input bg-background text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">Payment:</span>
                  <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="h-10 px-3 rounded-2xl border border-input bg-background text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                  >
                    <option value="All">All Payments</option>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="h-10 px-3 rounded-2xl border border-input bg-background text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="highest">Amount: High to Low</option>
                    <option value="lowest">Amount: Low to High</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pt-2 scrollbar-none border-t border-border/40">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider shrink-0 mr-1">
                Quick Filter:
              </span>
              {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Orders list / table */}
      <Card className="rounded-3xl border border-border bg-card shadow-sm overflow-hidden">
        <CardContent className="p-0">
          {displayedOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-3">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="text-base font-bold">No orders found</h3>
              <p className="text-xs text-muted-foreground max-w-sm">{emptyMessage}</p>
              {showFilters && (
                <Button variant="outline" size="sm" onClick={resetFilters} className="rounded-full text-xs mt-2">
                  Reset Filters
                </Button>
              )}
            </div>
          ) : (
            <InfiniteScroll
              dataLength={displayedOrders.length}
              next={fetchMoreOrders}
              hasMore={visibleCount < filteredOrders.length}
              loader={
                <div className="py-4 text-center text-xs text-muted-foreground font-medium">
                  Loading more orders...
                </div>
              }
              endMessage={
                <div className="py-4 text-center text-xs text-muted-foreground font-medium">
                  Showing all {filteredOrders.length} orders
                </div>
              }
            >
              {/* Mobile card view */}
              <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
                {displayedOrders.map((order) => (
                  <Card
                    key={(order as any)._id || order.id}
                    className="rounded-2xl border border-border/70 bg-card/60 shadow-xs hover:border-border transition-all p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
                      <div>
                        <span className="font-extrabold text-foreground text-sm font-mono">{order.orderNumber}</span>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {getStatusBadge(order.orderStatus)}
                        {getPaymentBadge(order.paymentStatus)}
                      </div>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="truncate">{order.customer?.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{order.shippingAddress.city}, {order.shippingAddress.state}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between bg-muted/40 p-2.5 rounded-xl text-xs">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Items</span>
                        <span className="font-bold text-foreground">{order.items.reduce((s, i) => s + i.quantity, 0)} items</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Total</span>
                        <span className="font-extrabold text-foreground text-sm">${order.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-border/40">
                      <Button variant="outline" size="icon" onClick={() => navigate(`/orders/${order.id}`)} className="h-8 w-8 text-indigo-400 border-border hover:bg-indigo-500/10 cursor-pointer" title="View Details">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => handleOpenStatusEdit(order)} className="h-8 w-8 text-amber-400 border-border hover:bg-amber-500/10 cursor-pointer" title="Update Status">
                        <SquarePen className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => handleOpenInvoice(order)} className="h-8 w-8 text-muted-foreground border-border hover:bg-muted cursor-pointer" title="Print Invoice">
                        <Printer className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Desktop table view */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-bold tracking-wider">
                      <th className="py-3 px-4">Order ID & Date</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Fulfillment</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {displayedOrders.map((order) => (
                      <tr key={(order as any)._id || order.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-4 px-4">
                          <span className="text-sm font-bold text-foreground font-mono">{order.orderNumber}</span>
                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-bold text-foreground text-xs">{order?.user?.name}</div>
                          <div className="text-[11px] text-muted-foreground truncate max-w-[150px]">{order.user?.email}</div>
                        </td>
                        <td className="py-4 px-4 text-xs font-medium text-foreground">
                          <div className="space-y-1.5 min-w-[220px] max-w-[300px]">
                            {order.items.map((rawItem: any, idx: number) => {
                              const p = rawItem.product || {}
                              const variants = Array.isArray(p?.variants) ? p.variants : []
                              const matchedVariant =
                                variants.find((v: any) => String(v._id) === String(rawItem.variantId)) ||
                                variants[0]
                              const options = Array.isArray(matchedVariant?.options)
                                ? matchedVariant.options
                                : []
                              const matchedOption =
                                options.find((opt: any) => String(opt._id) === String(rawItem.optionId)) ||
                                options[0]
                              const productName = p.name || rawItem.productName || rawItem.name || 'Product'
                              const image =
                                rawItem.image ||
                                matchedVariant?.images?.[0]?.imageUrl ||
                                p?.variants?.[0]?.images?.[0]?.imageUrl ||
                                ''
                              const size = rawItem.size || matchedOption?.size?.name || 'Free Size'
                              const color = rawItem.color || matchedVariant?.color?.name || ''
                              const colorHex = rawItem.colorHex || matchedVariant?.color?.hexCode || ''
                              const qty = Number(rawItem.quantity ?? 1)
                              const unitPrice = Number(
                                rawItem.unitPrice ??
                                  rawItem.price ??
                                  matchedOption?.discountPrice ??
                                  matchedOption?.price ??
                                  0
                              )
                              return (
                              <div
                                key={`${String(p._id || rawItem._id || idx)}-${idx}`}
                                className="flex items-center justify-between gap-2 bg-muted/40 px-2.5 py-1.5 rounded-lg border border-border/50"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {image && (
                                    <img
                                      src={image}
                                      alt={productName}
                                      className="h-7 w-7 rounded object-cover border border-border shrink-0"
                                    />
                                  )}
                                  <div className="min-w-0">
                                    <div className="font-semibold text-foreground truncate text-[11px]">
                                      {productName}
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                      <span>{size}</span>
                                      {color && (
                                        <>
                                          <span>•</span>
                                          <span className="inline-flex items-center gap-1">
                                            {colorHex && (
                                              <span
                                                className="inline-block h-2 w-2 rounded-full border border-border shrink-0"
                                                style={{ backgroundColor: colorHex }}
                                              />
                                            )}
                                            {color}
                                          </span>
                                        </>
                                      )}
                                      <span>•</span>
                                      <span>Qty: {qty}</span>
                                    </div>
                                  </div>
                                </div>
                                <span className="font-semibold text-foreground text-[11px] shrink-0">
                                  ₹{(unitPrice * qty).toFixed(2)}
                                </span>
                              </div>
                              )
                            })}
                          </div>
                        </td>
                        <td className="py-4 px-4 font-extrabold text-foreground text-sm">
                          ₹{order.totalAmount.toFixed(2)}
                        </td>
                        <td className="py-4 px-4">{getPaymentBadge((order.paymentStatus ? order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1) : 'Pending') as PaymentStatus)}</td>
                        <td className="py-4 px-4">{getStatusBadge((order.orderStatus ? (order.orderStatus.toLowerCase() === 'confirmed' ? 'Processing' : order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)) : 'Processing') as OrderStatus)}</td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button variant="outline" size="icon" onClick={() => navigate(`/orders/${order.id}`)} className="h-8 w-8 text-indigo-400 border-border hover:bg-indigo-500/10 cursor-pointer" title="View Details">
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => handleOpenStatusEdit(order)} className="h-8 w-8 text-amber-400 border-border hover:bg-amber-500/10 cursor-pointer" title="Update Status">
                              <SquarePen className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => handleOpenInvoice(order)} className="h-8 w-8 text-muted-foreground border-border hover:bg-muted cursor-pointer" title="Print Invoice">
                              <Printer className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </InfiniteScroll>
          )}
        </CardContent>
      </Card>

      {/* Edit Status Modal */}
      {selectedOrder && (
        <Dialog open={isStatusModalOpen} onOpenChange={setIsStatusModalOpen}>
          <DialogContent className="sm:max-w-md rounded-3xl p-6">
            <form onSubmit={handleSaveStatus}>
              <DialogHeader className="pb-2">
                <DialogTitle className="text-base font-bold">Update Order Status</DialogTitle>
                <DialogDescription className="text-xs">
                  Change fulfillment status for Order #{selectedOrder.orderNumber}.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-muted-foreground uppercase text-[10px]">Order Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs font-semibold focus:ring-1 focus:ring-ring"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-muted-foreground uppercase text-[10px]">Shipping / Tracking Number</label>
                  <Input
                    placeholder="e.g. FEDEX-98421034US"
                    value={editTrackingNumber}
                    onChange={(e) => setEditTrackingNumber(e.target.value)}
                    className="h-10 text-xs rounded-xl font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-muted-foreground uppercase text-[10px]">Internal Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Add fulfillment notes or customer instructions..."
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-input bg-background text-xs focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setIsStatusModalOpen(false)} className="rounded-full text-xs cursor-pointer">
                  Cancel
                </Button>
                <Button type="submit" className="rounded-full font-semibold text-xs px-5 cursor-pointer">
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Invoice Modal */}
      {selectedOrder && (
        <Dialog open={isInvoiceModalOpen} onOpenChange={setIsInvoiceModalOpen}>
          <DialogContent className="sm:max-w-xl rounded-3xl p-6 overflow-hidden">
            <DialogHeader className="pb-2">
              <DialogTitle className="text-base font-bold flex items-center justify-between">
                <span>Invoice Preview</span>
                <Button size="sm" onClick={() => window.print()} className="rounded-full text-xs font-semibold cursor-pointer">
                  <Printer className="h-3.5 w-3.5 mr-1.5" /> Print Invoice
                </Button>
              </DialogTitle>
            </DialogHeader>
            <div className="p-6 rounded-2xl border border-border bg-card space-y-6 text-xs font-sans">
              <div className="flex justify-between items-start border-b border-border pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-foreground tracking-tight">BAHA KIDS CLOTHING</h2>
                  <p className="text-[11px] text-muted-foreground">Official Sales Receipt & Invoice</p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-foreground text-sm">{selectedOrder.orderNumber}</p>
                  <p className="text-[11px] text-muted-foreground">Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-bold text-muted-foreground uppercase text-[10px]">Billed To</p>
                  <p className="font-bold text-foreground">{selectedOrder.customer.name}</p>
                  <p className="text-muted-foreground">{selectedOrder.customer.email}</p>
                  <p className="text-muted-foreground">{selectedOrder.customer.phone}</p>
                </div>
                <div>
                  <p className="font-bold text-muted-foreground uppercase text-[10px]">Ship To</p>
                  <p className="text-muted-foreground">{selectedOrder.shippingAddress.street}</p>
                  <p className="text-muted-foreground">{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}</p>
                  <p className="text-muted-foreground">{selectedOrder.shippingAddress.country}</p>
                </div>
              </div>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-muted/40 text-[10px] uppercase font-bold text-muted-foreground">
                    <tr>
                      <th className="p-2.5">Item Description</th>
                      <th className="p-2.5 text-center">Qty</th>
                      <th className="p-2.5 text-right">Price</th>
                      <th className="p-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {selectedOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td className="p-2.5">
                          <span className="font-semibold text-foreground">{item.productName}</span>
                          <span className="block text-[10px] text-muted-foreground">Color: {item.color} | Size: {item.size}</span>
                        </td>
                        <td className="p-2.5 text-center font-bold">{item.quantity}</td>
                        <td className="p-2.5 text-right font-mono">${item.unitPrice.toFixed(2)}</td>
                        <td className="p-2.5 text-right font-mono font-bold">${(item.quantity * item.unitPrice).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end pt-2">
                <div className="space-y-1 text-right font-mono min-w-[180px]">
                  <div className="flex justify-between text-muted-foreground"><span>Subtotal:</span><span>${selectedOrder.subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between text-muted-foreground"><span>Shipping:</span><span>${selectedOrder.shippingFee.toFixed(2)}</span></div>
                  <div className="flex justify-between text-muted-foreground"><span>Tax:</span><span>${selectedOrder.tax.toFixed(2)}</span></div>
                  <div className="flex justify-between font-extrabold text-foreground border-t border-border pt-1 text-sm"><span>Total:</span><span>${selectedOrder.totalAmount.toFixed(2)}</span></div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsInvoiceModalOpen(false)} className="rounded-full text-xs cursor-pointer">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
