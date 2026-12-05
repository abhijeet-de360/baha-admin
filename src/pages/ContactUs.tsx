import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MessageSquare, Loader2 } from "lucide-react";
import type { AppDispatch, RootState } from "@/store/store";
import { getContactUsList, STATUS } from "@/store/contactUsSlice";

export default function ContactUs() {
  const dispatch = useDispatch<AppDispatch>();
  const { contacts, total, status } = useSelector(
    (state: RootState) => state.contactUs
  );

  useEffect(() => {
    dispatch(getContactUsList());
  }, [dispatch]);

  const isLoading = status === STATUS.LOADING;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading contact inquiries...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-rose-500" />
            Contact Us Inquiries
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Total inquiries: {total}
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            <div className="h-5 w-48 rounded bg-muted" />
            <div className="h-10 w-full rounded bg-muted" />
            <div className="h-10 w-full rounded bg-muted" />
            <div className="h-10 w-full rounded bg-muted" />
          </div>
        ) : contacts.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            No contact inquiries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground border-b">
                <tr>
                  <th className="px-4 py-3 font-medium">#</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {contacts.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-4 text-muted-foreground">{idx + 1}</td>
                    <td className="px-4 py-4 font-medium">{item.name}</td>
                    <td className="px-4 py-4">{item.email}</td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {item.phone || "-"}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {item.orderId || "-"}
                    </td>
                    <td className="px-4 py-4">{item.subject}</td>
                    <td className="px-4 py-4 max-w-xs truncate" title={item.message}>
                      {item.message}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground whitespace-nowrap">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
