import { useState, useMemo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@/store/store'
import { getAllCustomers } from '@/store/customerSlice'
import InfiniteScroll from 'react-infinite-scroll-component'
import { Users, Search, Eye, Download, Mail, Phone, MapPin, ShoppingBag, Sparkles, ArrowUpDown, IndianRupee, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from '@/components/ui/dialog'
import { type Customer, } from '@/data/mockCustomers'
import { useNavigate } from 'react-router-dom'

export default function Customers() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const {
    customers: rawCustomers,
    total: totalCustomers,
    status: customerStatus,
  } = useSelector((state: RootState) => state.customer);
  const isLoading = customerStatus === 'loading' && rawCustomers.length === 0;

  const [customers, setCustomers] = useState<Customer[]>([])

  useEffect(() => {
    const mapped: Customer[] = (rawCustomers || []).map((u: any) => ({
      _id: u._id,
      id: u.userId || u._id,
      name: u.name || 'Customer',
      email: u.email || '',
      phone: u.phone || '',
      avatar: u.image || '',
      status: u.status === 'suspended' ? 'Suspended' : 'Active',
      joinedAt: u.createdAt || new Date().toISOString(),
      totalOrders: Number(u.totalOrders ?? 0),
      totalSpent: Number(u.totalSpent ?? 0),
      address: {
        street: '',
        city: '',
        state: '',
        pincode: '',
      },
      kids: [],
    })) as unknown as Customer[];
    setCustomers(mapped);
  }, [rawCustomers]);
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'highest_spent' | 'most_orders' | 'newest' | 'oldest' | 'name_asc'>('highest_spent')

  useEffect(() => {
    dispatch(
      getAllCustomers({
        keyword: searchQuery,
        sort: sortBy,
        limit: 10,
        offset: 0,
      })
    );
  }, [dispatch, searchQuery, sortBy]);

  // Infinite Scroll State
  const [visibleCount, setVisibleCount] = useState(10)

  // Reset batch count when filter/search changes
  useEffect(() => {
    setVisibleCount(10)
  }, [searchQuery, sortBy])

  // Feedback Notification State
  const [notification, setNotification] = useState<string | null>(null)

  const showToast = (message: string) => {
    setNotification(message)
    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  // Modals state
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  // Form State



  // Calculated Stats
  const stats = useMemo(() => {
    const total = customers.length
    const totalOrdersSum = customers.reduce((sum, c) => sum + c.totalOrders, 0)
    const totalSpentSum = customers.reduce((sum, c) => sum + c.totalSpent, 0)
    const avgSpent = total > 0 ? totalSpentSum / total : 0

    return { total, totalOrdersSum, totalSpentSum, avgSpent }
  }, [customers])

  const fetchMoreCustomers = () => {
    if (customers.length < totalCustomers) {
      dispatch(
        getAllCustomers({
          keyword: searchQuery,
          sort: sortBy,
          limit: 10,
          offset: customers.length,
        })
      );
    }
  };


  // Export CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Total Orders', 'Total Spent ($)', 'City', 'State', 'Joined Date']
    const csvRows = [
      headers.join(','),
      ...customers.map((c) =>
        [
          `"${c.id}"`,
          `"${c.name}"`,
          `"${c.email}"`,
          `"${c.phone}"`,
          c.totalOrders,
          c.totalSpent.toFixed(2),
          `"${c.address.city}"`,
          `"${c.address.state}"`,
          `"${new Date(c.createdAt).toLocaleDateString()}"`,
        ].join(',')
      ),
    ]

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `baha_customers_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showToast('Exported customer list as CSV.')
  }

  // Avatar Initials Helper
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="space-y-4 max-w-full mx-auto">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 bg-primary text-primary-foreground px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-in slide-in-from-top-5 duration-300">
          <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Users className="h-7 w-7 text-indigo-500" />
            Customers Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage customer accounts, track purchase metrics, and review customer order history.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="gap-2 text-sm font-medium border-border hover:bg-accent cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>


        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card/80 border-border/60 shadow-sm backdrop-blur-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Customers</p>
              <h3 className="text-2xl font-bold mt-1 text-foreground">{stats.total}</h3>
              <p className="text-xs text-emerald-500 font-medium mt-1 flex items-center gap-1">
                +12.5% <span className="text-muted-foreground font-normal">from last month</span>
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 border-border/60 shadow-sm backdrop-blur-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Orders Placed</p>
              <h3 className="text-2xl font-bold mt-1 text-foreground">{stats.totalOrdersSum}</h3>
              <p className="text-xs text-muted-foreground mt-1">Across all customer accounts</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <ShoppingBag className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 border-border/60 shadow-sm backdrop-blur-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Customer Revenue</p>
              <h3 className="text-2xl font-bold mt-1 text-foreground">₹{stats.totalSpentSum.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Avg. ₹{stats.avgSpent.toFixed(2)} / customer
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
              <IndianRupee className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search Toolbar */}
      <Card className="bg-card border-border shadow-xs">
        <CardContent className="p-4 md:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search customers by name, email, phone, city, or ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                }}
                className="pl-9 bg-background border-border"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Sort By Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                  <ArrowUpDown className="h-3.5 w-3.5" /> Sort:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="h-9 rounded-md border border-border bg-background px-3 py-1 text-sm font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option value="highest_spent">Highest Total Spent</option>
                  <option value="most_orders">Most Orders Placed</option>
                  <option value="newest">Recently Joined</option>
                  <option value="oldest">Earliest Joined</option>
                  <option value="name_asc">Name (A - Z)</option>
                </select>
              </div>

              {/* Reset Filters button if active */}
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('')
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground h-9"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customers List Container */}
      <Card className="bg-card border-border shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>Loading customers...</span>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <div className="flex flex-col items-center justify-center gap-2">
              <Users className="h-10 w-10 text-muted-foreground/40" />
              <p className="font-medium text-base text-foreground">No customers found</p>
              <p className="text-xs max-w-sm text-muted-foreground">
                Try adjusting your search query to find the customer you are looking for.
              </p>
            </div>
          </div>
        ) : (
          <InfiniteScroll
            dataLength={customers.length}
            next={fetchMoreCustomers}
            hasMore={customers.length < totalCustomers}
            loader={
              <div className="py-4 text-center text-xs text-muted-foreground font-medium">
                Loading more customers...
              </div>
            }
            endMessage={
              <div className="py-4 text-center text-xs text-muted-foreground font-medium">
                Showing all {totalCustomers} customers
              </div>
            }
          >
            {/* Mobile & Tablet Card View (screens smaller than lg) */}
            <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
              {customers.map((customer) => (
                <Card
                  key={customer.id}
                  className="rounded-2xl border border-border/70 bg-card/60 shadow-xs hover:border-indigo-500/40 transition-all p-4 space-y-3"
                >
                  {/* Customer Header: Avatar & Name */}
                  <div className="flex items-center gap-3 border-b border-border/50 pb-3">
                    <Avatar className="h-11 w-11 border border-border shadow-xs shrink-0">
                      {customer.avatar && <AvatarImage src={customer.avatar} alt={customer.name} />}
                      <AvatarFallback className="bg-indigo-500/10 text-indigo-500 font-bold">
                        {getInitials(customer.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h4 className="font-bold text-foreground text-sm truncate">{customer.name}</h4>
                      <p className="text-[11px] text-muted-foreground font-mono">{customer.id}</p>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2 text-foreground">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{customer.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span>{customer.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground pt-0.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">{customer.address.city}, {customer.address.state}</span>
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="flex items-center justify-between bg-muted/30 p-2.5 rounded-xl border border-border/40 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Orders</span>
                      <div className="inline-flex items-center gap-1 font-bold text-foreground mt-0.5">
                        <ShoppingBag className="h-3 w-3 text-indigo-400" />
                        {customer.totalOrders}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Total Spent</span>
                      <span className="font-extrabold text-foreground text-sm">
                        ${customer.totalSpent.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-border/40">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => navigate(`/customers/${(customer as any)._id || customer.id}`)}
                      className="h-8 w-8 text-indigo-400 border-border hover:bg-indigo-500/10 cursor-pointer"
                      title="View Customer Profile"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>


                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop Table View (screens lg and larger) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-[11px] uppercase font-bold text-muted-foreground tracking-wider">
                    <th className="py-3 px-4">Customer Details</th>
                    <th className="py-3 px-4">Contact Info</th>
                    <th className="py-3 px-4 text-center">Orders</th>
                    <th className="py-3 px-4 text-right">Total Spent</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {customers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-muted/20 transition-colors">
                      {/* Customer Details */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-border shadow-xs shrink-0">
                            {customer.avatar && <AvatarImage src={customer.avatar} alt={customer.name} />}
                            <AvatarFallback className="bg-indigo-500/10 text-indigo-500 font-bold">
                              {getInitials(customer.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <h4 className="font-bold text-foreground text-sm truncate">{customer.name}</h4>
                            <p className="text-[11px] text-muted-foreground font-mono">{customer.id}</p>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="py-4 px-4 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-foreground">
                          <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span className="truncate max-w-[180px]">{customer.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Phone className="h-3.5 w-3.5 shrink-0" />
                          <span>{customer.phone}</span>
                        </div>
                      </td>

                      {/* Orders Count */}
                      <td className="py-4 px-4 text-center font-semibold text-foreground">
                        <div className="inline-flex items-center gap-1 bg-muted/60 px-2.5 py-1 rounded-full text-xs">
                          <ShoppingBag className="h-3 w-3 text-indigo-400" />
                          {customer.totalOrders}
                        </div>
                      </td>

                      {/* Total Spent */}
                      <td className="py-4 px-4 text-right">
                        <span className="font-bold text-foreground text-sm">
                          ₹{customer.totalSpent.toFixed(2)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => navigate(`/customers/${(customer as any)._id || customer.id}`)}
                            title="View Customer Profile"
                            className="h-8 w-8 text-indigo-400 border-border hover:bg-indigo-500/10 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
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
      </Card>

      {/* Customer Detail Drawer / Modal */}
      {selectedCustomer && (
        <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border p-6">
            <DialogHeader className="border-b border-border pb-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 border-2 border-indigo-500/30 shadow-md">
                    {selectedCustomer.avatar && <AvatarImage src={selectedCustomer.avatar} alt={selectedCustomer.name} />}
                    <AvatarFallback className="bg-indigo-500/20 text-indigo-500 font-bold text-lg">
                      {getInitials(selectedCustomer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                      {selectedCustomer.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground font-mono mt-0.5">
                      {selectedCustomer.id} &bull; Member since{' '}
                      {new Date(selectedCustomer.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </DialogDescription>
                  </div>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-6 pt-4">
              {/* Highlights Metric Strip */}
              <div className="grid grid-cols-2 gap-3 bg-muted/40 p-4 rounded-xl border border-border">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Total Spent</p>
                  <p className="text-lg font-bold text-indigo-400 mt-0.5">${selectedCustomer.totalSpent.toFixed(2)}</p>
                </div>
                <div className="text-center border-l border-border">
                  <p className="text-xs text-muted-foreground">Total Orders</p>
                  <p className="text-lg font-bold text-foreground mt-0.5">{selectedCustomer.totalOrders}</p>
                </div>
              </div>

              {/* Contact & Shipping Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-background border border-border space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-indigo-400" /> Contact Information
                  </h4>
                  <div className="space-y-1 text-sm pt-1">
                    <p className="text-foreground font-medium flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-normal">Email:</span> {selectedCustomer.email}
                    </p>
                    <p className="text-foreground font-medium flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-normal">Phone:</span> {selectedCustomer.phone}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-background border border-border space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-indigo-400" /> Primary Address
                  </h4>
                  <div className="text-sm pt-1 space-y-0.5 text-muted-foreground">
                    <p className="text-foreground font-medium">{selectedCustomer.address.street}</p>
                    <p>
                      {selectedCustomer.address.city}, {selectedCustomer.address.state} {selectedCustomer.address.zipCode}
                    </p>
                    <p>{selectedCustomer.address.country}</p>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="border-t border-border pt-4 mt-6">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
