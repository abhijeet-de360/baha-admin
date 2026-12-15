import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { type Customer } from "@/data/mockCustomers";
import {  User,  Mail,  Phone,  MapPin,  ShoppingBag,  DollarSign,  CalendarDays,  Clock,  FileText,  Star,  ArrowLeft,  Loader2,} from "lucide-react";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { getCustomerById } from "@/store/customerSlice";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  VIP: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  Inactive: "bg-muted text-muted-foreground border-border",
  Blocked: "bg-rose-500/15 text-rose-500 border-rose-500/30",
};

const GROUP_STYLES: Record<string, string> = {
  Regular: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  VIP: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  Wholesale: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  New: "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function CustomerDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { selectedCustomerDetails, status } = useSelector(
    (state: RootState) => state.customer
  );

  useEffect(() => {
    if (id) {
      dispatch(getCustomerById(id));
    }
  }, [dispatch, id]);

  const customer: Customer | null = useMemo(() => {
    const u = selectedCustomerDetails?.user;
    if (!u) return null;
    const defaultAddr =
      selectedCustomerDetails?.addresses?.find((a: any) => a.isDefault) ||
      selectedCustomerDetails?.addresses?.[0] ||
      {};
    return {
      id: u.userId || u._id,
      name: u.name || "Customer",
      email: u.email || "",
      phone: u.phone || "",
      avatar: u.image || "",
      status: u.status === "suspended" ? "Blocked" : "Active",
      group: "Regular",
      totalOrders: Number(u.totalOrders ?? 0),
      totalSpent: Number(u.totalSpent ?? 0),
      createdAt: u.createdAt || new Date().toISOString(),
      address: {
        street: [defaultAddr.addressLine1, defaultAddr.addressLine2]
          .filter(Boolean)
          .join(", "),
        city: defaultAddr.city || "",
        state: defaultAddr.state || "",
        pincode: defaultAddr.pinCode || "",
        country: "India",
      },
      kids: selectedCustomerDetails?.kids || [],
    } as unknown as Customer;
  }, [selectedCustomerDetails]);

  if (status === "loading" && !selectedCustomerDetails) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>Loading customer details...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-full mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/customers")}
            className="h-10 w-10 rounded-2xl border-border hover:bg-muted cursor-pointer shrink-0"
            title="Back to Orders"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5 text-foreground">
            <User className="h-7 w-7 text-emerald-500" /> Customer Details
          </h1>
        </div>
      </div>

      {!customer ? (
        <div className="py-20 text-center text-muted-foreground">
          <User className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Customer not found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── Left Column: Profile Card ───────────────────── */}
          <Card className="lg:col-span-1 bg-card border-border shadow-sm">
            <CardContent className="p-6 flex flex-col sm:flex-row lg:flex-col items-center sm:items-start lg:items-center text-center sm:text-left lg:text-center gap-5">
              {/* Avatar + identity (always stacked together) */}
              <div className="flex flex-col items-center gap-4 shrink-0">
                <Avatar className="h-24 w-24 border-2 border-indigo-500/30 shadow-lg">
                  {customer.avatar && (
                    <AvatarImage src={customer.avatar} alt={customer.name} />
                  )}
                  <AvatarFallback className="bg-indigo-500/20 text-indigo-400 font-bold text-2xl">
                    {getInitials(customer.name)}
                  </AvatarFallback>
                </Avatar>

                {/* Name & ID */}
                <div className="text-center">
                  <h2 className="text-xl font-bold text-foreground">
                    {customer.name}
                  </h2>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">
                    {customer.id}
                  </p>
                </div>

                {/* Status & Group badges */}
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <Badge
                    variant="outline"
                    className={`text-xs font-semibold px-2.5 py-0.5 ${STATUS_STYLES[customer.status] ?? ""}`}
                  >
                    <Star className="h-3 w-3 mr-1" />
                    {customer.status}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`text-xs font-semibold px-2.5 py-0.5 ${GROUP_STYLES[customer.group] ?? ""}`}
                  >
                    {customer.group}
                  </Badge>
                </div>

                {/* Member since */}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                  Member since{" "}
                  {new Date(customer.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              </div>

              {/* Divider — horizontal on mobile/lg, vertical on sm */}
              <div className="w-full sm:w-px sm:h-auto sm:self-stretch lg:w-full lg:h-px border-t sm:border-t-0 sm:border-l lg:border-l-0 lg:border-t border-border" />

              {/* Contact info */}
              <div className="w-full space-y-2.5 text-sm text-left">
                <div className="flex items-center gap-2.5 text-foreground">
                  <Mail className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span className="truncate">{customer.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{customer.phone}</span>
                </div>
                <div className="flex items-start gap-2.5 text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    {customer.address.street},<br />
                    {customer.address.city}, {customer.address.state}{" "}
                    {customer.address.zipCode},<br />
                    {customer.address.country}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ── Right Column ───────────────────────────────── */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* Stats Strip */}
            <div className="grid grid-cols-3 gap-4">
              {[
                {
                  icon: <ShoppingBag className="h-5 w-5" />,
                  label: "Total Orders",
                  value: customer.totalOrders,
                  color: "text-indigo-400",
                  bg: "bg-indigo-500/10",
                },
                {
                  icon: <DollarSign className="h-5 w-5" />,
                  label: "Total Spent",
                  value: `₹${customer.totalSpent.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                  color: "text-emerald-400",
                  bg: "bg-emerald-500/10",
                },
                {
                  icon: <Clock className="h-5 w-5" />,
                  label: "Last Order",
                  value: new Date(customer.lastOrderDate).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  ),
                  color: "text-cyan-400",
                  bg: "bg-cyan-500/10",
                },
              ].map((stat) => (
                <Card
                  key={stat.label}
                  className="bg-card border-border shadow-sm"
                >
                  <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-1.5">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}
                    >
                      {stat.icon}
                    </div>
                    <p className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider">
                      {stat.label}
                    </p>
                    <p className="text-base font-bold text-foreground">
                      {stat.value}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Notes */}
            {customer.notes && (
              <Card className="bg-card border-border shadow-sm">
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-400" /> Notes
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  <p className="text-sm text-foreground leading-relaxed">
                    {customer.notes}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      <Card className="border border-border/60 shadow-xs bg-card">
        <CardHeader className="pb-3 border-b border-border/50">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-primary" />
            <span>Orders ({(selectedCustomerDetails?.orders || []).length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {(selectedCustomerDetails?.orders || []).length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              No orders placed yet.
            </p>
          ) : (
            <div className="space-y-3">
              {(selectedCustomerDetails?.orders || []).map((o: any) => (
                <div
                  key={o._id}
                  className="p-3.5 rounded-xl border border-border bg-background flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-foreground font-mono">#{o.orderNumber}</p>
                    <p className="text-muted-foreground mt-0.5">
                      {o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-IN") : ""} &bull;{" "}
                      {(o.items || []).length} items &bull;{" "}
                      <span className="capitalize font-medium text-foreground">{o.orderStatus}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-foreground text-sm">
                      ₹{Number(o.totalAmount ?? 0).toFixed(2)}
                    </p>
                    <span className="text-[11px] text-muted-foreground capitalize">
                      {o.paymentStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
