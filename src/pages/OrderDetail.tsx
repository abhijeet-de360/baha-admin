import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@/store/store'
import { getOrderById, updateOrderStatus } from '@/store/orderSlice'
import {
  ArrowLeft,
  Calendar,
  User,
  MapPin,
  CreditCard,
  Printer,
  Edit3,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  AlertCircle,
  Package,
  DollarSign,
  FileText,
  Sparkles,
  Phone,
  Mail,
  Copy,
  Check,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { Input } from '@/components/ui/input'

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const { selectedOrder, status: orderStateStatus } = useSelector((state: RootState) => state.order)

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [copiedTracking, setCopiedTracking] = useState(false)

  // Status Edit Modal State
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [editStatus, setEditStatus] = useState<OrderStatus>('Pending')
  const [editTrackingNumber, setEditTrackingNumber] = useState('')
  const [editNotes, setEditNotes] = useState('')

  // Invoice Modal State
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false)

  useEffect(() => {
    if (id) {
      dispatch(getOrderById(id))
    }
  }, [dispatch, id])

  useEffect(() => {
    if (selectedOrder) {
      const s = selectedOrder.orderStatus || 'Processing'
      setEditStatus((s.charAt(0).toUpperCase() + s.slice(1)) as OrderStatus)
      setEditTrackingNumber(selectedOrder.trackingNumber || '')
      setEditNotes(selectedOrder.notes || '')
    }
  }, [selectedOrder])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedOrder) return

    const ok = await dispatch(
      updateOrderStatus(selectedOrder._id, editStatus.toLowerCase())
    )
    if (ok && id) {
      dispatch(getOrderById(id))
      setIsStatusModalOpen(false)
      showToast(`Order status updated to "${editStatus}"`)
    }
  }

  const handleCopyTracking = (tracking: string) => {
    navigator.clipboard.writeText(tracking)
    setCopiedTracking(true)
    showToast('Tracking number copied to clipboard.')
    setTimeout(() => setCopiedTracking(false), 2000)
  }

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Delivered':
        return (
          <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-bold px-3 py-1 text-xs gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" /> Delivered
          </Badge>
        )
      case 'Shipped':
        return (
          <Badge className="bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20 font-bold px-3 py-1 text-xs gap-1.5">
            <Truck className="h-3.5 w-3.5" /> Shipped
          </Badge>
        )
      case 'Processing':
        return (
          <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20 font-bold px-3 py-1 text-xs gap-1.5">
            <Clock className="h-3.5 w-3.5" /> Processing
          </Badge>
        )
      case 'Pending':
        return (
          <Badge className="bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/20 font-bold px-3 py-1 text-xs gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" /> Pending
          </Badge>
        )
      case 'Cancelled':
        return (
          <Badge className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20 font-bold px-3 py-1 text-xs gap-1.5">
            <XCircle className="h-3.5 w-3.5" /> Cancelled
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getPaymentBadge = (status: PaymentStatus) => {
    switch (status) {
      case 'Paid':
        return (
          <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/20 font-bold text-xs">
            Paid
          </Badge>
        )
      case 'Pending':
        return (
          <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/20 font-bold text-xs">
            Pending
          </Badge>
        )
      case 'Refunded':
        return (
          <Badge className="bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/20 font-bold text-xs">
            Refunded
          </Badge>
        )
    }
  }

  if (orderStateStatus === 'loading') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground font-medium">
          Loading order details...
        </p>
      </div>
    )
  }

  if (!selectedOrder) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <div className="p-4 rounded-full bg-muted inline-block text-muted-foreground">
          <Package className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold">Order Not Found</h2>
        <p className="text-xs text-muted-foreground">
          No order matching identifier "{id}" was found in the system.
        </p>
        <Button onClick={() => navigate('/orders')} className="gap-2 text-xs">
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Button>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full mx-auto pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 bg-primary text-primary-foreground text-xs font-semibold px-4 py-3 rounded-2xl shadow-2xl border border-border animate-in fade-in slide-in-from-top-4">
          <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(-1)}
            className="h-10 w-10 rounded-2xl border-border hover:bg-muted cursor-pointer shrink-0"
            title="Back to Orders"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {selectedOrder.orderNumber || selectedOrder._id}
              </h1>
              {getStatusBadge((selectedOrder.orderStatus ? selectedOrder.orderStatus.charAt(0).toUpperCase() + selectedOrder.orderStatus.slice(1) : 'Processing') as OrderStatus)}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Placed on{' '}
              {new Date(selectedOrder.createdAt).toLocaleString('en-US', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const s = selectedOrder.orderStatus || 'Processing'
              setEditStatus((s.charAt(0).toUpperCase() + s.slice(1)) as OrderStatus)
              setEditTrackingNumber(selectedOrder.trackingNumber || '')
              setEditNotes(selectedOrder.notes || '')
              setIsStatusModalOpen(true)
            }}
            className="gap-2 text-xs font-semibold border-border hover:bg-accent cursor-pointer"
          >
            <Edit3 className="h-4 w-4 text-primary" /> Update Status
          </Button>

          <Button
            onClick={() => setIsInvoiceModalOpen(true)}
            className="gap-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md cursor-pointer"
          >
            <Printer className="h-4 w-4" /> Print Invoice
          </Button>
        </div>
      </div>

      {/* Fulfillment Status Tracker Card */}
      <Card className="rounded-3xl border border-border bg-card shadow-xs">
        <CardContent className="p-6">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4">
            Order Fulfillment Progress
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Order Placed', step: 1, active: true },
              {
                label: 'Processing',
                step: 2,
                active: ['processing', 'shipped', 'delivered'].includes(String(selectedOrder.orderStatus || '').toLowerCase()),
              },
              {
                label: 'Shipped',
                step: 3,
                active: ['shipped', 'delivered'].includes(String(selectedOrder.orderStatus || '').toLowerCase()),
              },
              { label: 'Delivered', step: 4, active: String(selectedOrder.orderStatus || '').toLowerCase() === 'delivered' },
            ].map((s, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border text-center transition-all ${s.active
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-foreground'
                    : 'bg-muted/30 border-border/50 text-muted-foreground'
                  }`}
              >
                <div
                  className={`h-8 w-8 mx-auto mb-2 rounded-full flex items-center justify-center font-bold text-xs ${s.active
                      ? 'bg-emerald-500 text-white shadow-md'
                      : 'bg-muted text-muted-foreground border border-border'
                    }`}
                >
                  {s.active ? <CheckCircle2 className="h-4 w-4" /> : s.step}
                </div>
                <span className="text-xs font-bold block">{s.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 2-Column Info Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Customer & Shipping */}
        <div className="lg:col-span-2 space-y-6">
          {/* Purchased Items Card */}
          <Card className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Package className="h-4 w-4 text-indigo-500" />
                Items Purchased ({(selectedOrder.items || []).reduce((acc: number, i: any) => acc + Number(i.quantity ?? 1), 0)})
              </h3>

              <div className="border border-border rounded-2xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3 px-4">Item Details</th>
                      <th className="py-3 px-4">Color & Size</th>
                      <th className="py-3 px-4 text-center">Qty</th>
                      <th className="py-3 px-4 text-right">Unit Price</th>
                      <th className="py-3 px-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(selectedOrder.items || []).map((item: any, idx: number) => {
                      const p = item.product || {}
                      const variants = Array.isArray(p?.variants) ? p.variants : []
                      const matchedVariant = variants.find((v: any) => String(v._id) === String(item.variantId)) || variants[0]
                      const options = Array.isArray(matchedVariant?.options) ? matchedVariant.options : []
                      const matchedOption = options.find((opt: any) => String(opt._id) === String(item.optionId)) || options[0]
                      const unitPrice = Number(item.unitPrice ?? item.price ?? matchedOption?.discountPrice ?? matchedOption?.price ?? 0)
                      const qty = Number(item.quantity ?? 1)
                      const productName = p.name || item.name || 'Product'
                      const sku = item.sku || matchedOption?.sku || p.sku || ''
                      const image = item.image || matchedVariant?.images?.[0]?.imageUrl || p?.variants?.[0]?.images?.[0]?.imageUrl || ''
                      const size = item.size || matchedOption?.size?.name || 'Free Size'
                      const color = item.color || matchedVariant?.color?.name || ''
                      const colorHex = item.colorHex || matchedVariant?.color?.hexCode || matchedVariant?.color?.code || ''
                      return (
                      <tr key={String(p._id || item._id || idx)} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={image}
                              alt={productName}
                              className="h-12 w-12 rounded-xl object-cover border border-border shrink-0 shadow-2xs"
                            />
                            <div className="min-w-0">
                              <span className="font-bold text-foreground text-sm line-clamp-1 block">
                                {productName}
                              </span>
                              {sku && (
                                <span className="text-[11px] font-mono text-muted-foreground">
                                  SKU: {sku}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {colorHex && (
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-border shrink-0 shadow-2xs"
                                style={{ backgroundColor: colorHex }}
                              />
                            )}
                            {color && (
                              <span className="font-medium text-foreground text-xs">{color}</span>
                            )}
                            <span className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-bold border border-border">
                              {size}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-sm">{qty}</td>
                        <td className="py-3.5 px-4 text-right font-mono">₹{unitPrice.toFixed(2)}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-sm">
                          ₹{(qty * unitPrice).toFixed(2)}
                        </td>
                      </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Customer & Address Details Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Customer Details */}
            <Card className="rounded-3xl border border-border bg-card shadow-xs">
              <CardContent className="p-5 space-y-3">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <User className="h-4 w-4 text-indigo-500" /> Customer Information
                </h4>
                <div className="flex items-center gap-3 pt-1">
                  {selectedOrder.user?.image ? (
                    <img
                      src={selectedOrder.user.image}
                      alt={selectedOrder.customerName || selectedOrder.user?.name || 'Customer'}
                      className="h-11 w-11 rounded-full object-cover border border-border shadow-2xs"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-full bg-indigo-500/10 text-indigo-500 font-bold flex items-center justify-center text-sm">
                      {(selectedOrder.customerName || selectedOrder.user?.name || 'C').charAt(0)}
                    </div>
                  )}
                  <div className="space-y-0.5">
                    <p className="font-bold text-foreground text-sm">
                      {selectedOrder.customerName || selectedOrder.user?.name || selectedOrder.shippingAddress?.name || 'Customer'}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Mail className="h-3 w-3 shrink-0" /> {selectedOrder.customerEmail || selectedOrder.user?.email || '—'}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="h-3 w-3 shrink-0" /> {selectedOrder.customerPhone || selectedOrder.user?.phone || selectedOrder.shippingAddress?.phone || '—'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card className="rounded-3xl border border-border bg-card shadow-xs">
              <CardContent className="p-5 space-y-3">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-indigo-500" /> Shipping Destination
                </h4>
                <div className="text-xs space-y-1.5 text-muted-foreground pt-1">
                  {selectedOrder.shippingAddress?.name && (
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground text-sm">
                        {selectedOrder.shippingAddress.name}
                      </span>
                      {selectedOrder.shippingAddress?.addressType && (
                        <Badge variant="outline" className="text-[10px] uppercase px-1.5 py-0">
                          {selectedOrder.shippingAddress.addressType}
                        </Badge>
                      )}
                    </div>
                  )}
                  <p className="font-medium text-foreground">
                    {[selectedOrder.shippingAddress?.addressLine1, selectedOrder.shippingAddress?.addressLine2]
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </p>
                  {selectedOrder.shippingAddress?.landmark && (
                    <p>Landmark: {selectedOrder.shippingAddress.landmark}</p>
                  )}
                  <p>
                    {[selectedOrder.shippingAddress?.city, selectedOrder.shippingAddress?.state]
                      .filter(Boolean)
                      .join(', ')}
                    {(selectedOrder.shippingAddress?.pinCode || selectedOrder.shippingAddress?.pincode)
                      ? ` - ${selectedOrder.shippingAddress?.pinCode || selectedOrder.shippingAddress?.pincode}`
                      : ''}
                  </p>
                  <p className="font-medium">{selectedOrder.shippingAddress?.country || 'India'}</p>
                  {selectedOrder.shippingAddress?.phone && (
                    <p className="flex items-center gap-1 pt-0.5">
                      <Phone className="h-3 w-3 shrink-0" /> {selectedOrder.shippingAddress.phone}
                    </p>
                  )}

                  {selectedOrder.trackingNumber && (
                    <div className="pt-2 flex items-center justify-between bg-muted/40 p-2 rounded-xl border border-border/50">
                      <span className="font-mono text-xs font-bold text-indigo-400">
                        {selectedOrder.trackingNumber}
                      </span>
                      <button
                        onClick={() => handleCopyTracking(selectedOrder.trackingNumber)}
                        className="text-muted-foreground hover:text-foreground cursor-pointer"
                        title="Copy Tracking"
                      >
                        {copiedTracking ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right Column: Payment & Order Summary */}
        <div className="space-y-6">
          {/* Order Summary Box */}
          <Card className="rounded-3xl border border-border bg-card shadow-xs">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2 border-b border-border pb-3">
                <DollarSign className="h-4 w-4 text-indigo-500" /> Payment & Billing Summary
              </h3>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between text-muted-foreground">
                  <span>Items Subtotal:</span>
                  <span className="text-foreground font-semibold">₹{Number(selectedOrder.subtotal ?? 0).toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping Fee:</span>
                  <span className="text-foreground font-semibold">₹{Number(selectedOrder.deliveryFee ?? 0).toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Tax:</span>
                  <span className="text-foreground font-semibold">₹{Number(selectedOrder.tax ?? 0).toFixed(2)}</span>
                </div>

                {Number(selectedOrder.couponDiscount ?? 0) > 0 && (
                  <div className="flex justify-between text-emerald-500 font-semibold">
                    <span>Discount Applied:</span>
                    <span>-₹{Number(selectedOrder.couponDiscount ?? 0).toFixed(2)}</span>
                  </div>
                )}

                <div className="border-t border-border pt-3 mt-2 flex justify-between text-base font-bold text-foreground">
                  <span>Grand Total:</span>
                  <span className="text-indigo-400 font-extrabold">₹{Number(selectedOrder.totalAmount ?? 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Status & Method */}
              <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block">Payment Method</span>
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <CreditCard className="h-3.5 w-3.5 text-muted-foreground" />{' '}
                    {selectedOrder.paymentMethod === 'cashOnDelivery' || selectedOrder.paymentMethod === 'cod' ? 'COD' : 'Online'}
                  </span>
                </div>
                <div>{getPaymentBadge((selectedOrder.paymentStatus ? selectedOrder.paymentStatus.charAt(0).toUpperCase() + selectedOrder.paymentStatus.slice(1) : 'Pending') as PaymentStatus)}</div>
              </div>
            </CardContent>
          </Card>

          {/* Admin Notes Card if present */}
          {selectedOrder.notes && (
            <Card className="rounded-3xl border border-border bg-card shadow-xs">
              <CardContent className="p-5 space-y-2">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <FileText className="h-4 w-4 text-indigo-500" /> Customer Notes
                </h4>
                <p className="text-xs text-foreground italic bg-muted/30 p-3 rounded-xl border border-border/50">
                  "{selectedOrder.notes}"
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      <Dialog open={isStatusModalOpen} onOpenChange={setIsStatusModalOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Edit3 className="h-5 w-5 text-indigo-400" /> Update Order Status
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Modify the order fulfillment status and add shipping tracking information.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdateStatus} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Order Status</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                className="w-full h-10 rounded-xl border border-border bg-background px-3 py-1 text-sm font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Tracking Number</label>
              <Input
                placeholder="e.g. FEDEX-98421034US"
                value={editTrackingNumber}
                onChange={(e) => setEditTrackingNumber(e.target.value)}
                className="h-10 rounded-xl border-border bg-background text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Admin Notes</label>
              <textarea
                placeholder="Internal notes regarding delivery..."
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[60px]"
              />
            </div>

            <DialogFooter className="pt-3 border-t border-border gap-2">
              <Button type="button" variant="outline" onClick={() => setIsStatusModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                Save Status
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Invoice Modal */}
      <Dialog open={isInvoiceModalOpen} onOpenChange={setIsInvoiceModalOpen}>
        <DialogContent className="sm:max-w-2xl rounded-3xl p-6 bg-card border-border max-h-[90vh] overflow-y-auto">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle className="text-lg font-bold flex items-center justify-between">
              <span>Tax Invoice - {selectedOrder.orderNumber || selectedOrder._id}</span>
            </DialogTitle>
          </DialogHeader>

          <div id="printable-invoice" className="p-6 bg-white text-black rounded-xl space-y-6 text-xs">
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">BAHA STORE</h2>
                <p className="text-[11px] text-gray-500">Official Purchase Invoice</p>
              </div>
              <div className="text-right font-mono text-[11px]">
                <p className="font-bold">{selectedOrder.orderNumber || selectedOrder._id}</p>
                <p className="text-gray-500">{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-bold text-[11px] uppercase text-gray-500">Billed To:</p>
                <p className="font-bold text-sm">{selectedOrder.customerName || selectedOrder.user?.name || 'Customer'}</p>
                <p>{selectedOrder.customerEmail || selectedOrder.user?.email || ''}</p>
                <p>{selectedOrder.customerPhone || selectedOrder.user?.phone || ''}</p>
              </div>
              <div>
                <p className="font-bold text-[11px] uppercase text-gray-500">Shipping Address:</p>
                <p className="font-semibold">
                  {[selectedOrder.shippingAddress?.addressLine1, selectedOrder.shippingAddress?.addressLine2]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p>
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                  {selectedOrder.shippingAddress?.pinCode || selectedOrder.shippingAddress?.pincode}
                </p>
                <p>{selectedOrder.shippingAddress?.country || 'India'}</p>
              </div>
            </div>

            <table className="w-full text-left border-collapse border-y border-gray-200">
              <thead>
                <tr className="bg-gray-50 text-[10px] uppercase font-bold text-gray-500">
                  <th className="p-2">Item</th>
                  <th className="p-2 text-center">Qty</th>
                  <th className="p-2 text-right">Price</th>
                  <th className="p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(selectedOrder.items || []).map((item: any, idx: number) => {
                  const p = item.product || {}
                  const price = Number(item.unitPrice ?? item.price ?? p?.variants?.[0]?.options?.[0]?.discountPrice ?? 0)
                  const qty = Number(item.quantity ?? 1)
                  return (
                  <tr key={String(p._id || item._id || idx)}>
                    <td className="p-2 font-medium">{p.name || item.name || 'Product'}</td>
                    <td className="p-2 text-center">{qty}</td>
                    <td className="p-2 text-right font-mono">₹{price.toFixed(2)}</td>
                    <td className="p-2 text-right font-mono font-bold">₹{(qty * price).toFixed(2)}</td>
                  </tr>
                  )
                })}
              </tbody>
            </table>

            <div className="flex justify-end font-mono text-xs">
              <div className="w-48 space-y-1 text-right">
                <div className="flex justify-between"><span>Subtotal:</span><span>₹{Number(selectedOrder.subtotal ?? 0).toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Shipping:</span><span>₹{Number(selectedOrder.deliveryFee ?? 0).toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Tax:</span><span>₹{Number(selectedOrder.tax ?? 0).toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-sm border-t pt-1"><span>Total:</span><span>₹{Number(selectedOrder.totalAmount ?? 0).toFixed(2)}</span></div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 border-t border-border pt-3">
            <Button variant="outline" onClick={() => setIsInvoiceModalOpen(false)}>
              Close
            </Button>
            <Button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              <Printer className="h-4 w-4 mr-1" /> Print / Save PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
