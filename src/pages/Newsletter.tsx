import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Mail, Loader2 } from "lucide-react";
import type { AppDispatch, RootState } from "@/store/store";
import { getNewsletterList, STATUS } from "@/store/newsletterSlice";

export default function Newsletter() {
  const dispatch = useDispatch<AppDispatch>();
  const { newsletters, total, status } = useSelector(
    (state: RootState) => state.newsletter
  );

  useEffect(() => {
    dispatch(getNewsletterList());
  }, [dispatch]);

  const isLoading = status === STATUS.LOADING;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading newsletter subscribers...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Mail className="h-6 w-6 text-indigo-500" />
            Newsletter Subscribers
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Total subscribers: {total}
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
        ) : newsletters.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            No newsletter subscribers found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">#</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Subscribed At</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {newsletters.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 text-muted-foreground">{idx + 1}</td>
                    <td className="px-6 py-4 font-medium">{item.email}</td>
                    <td className="px-6 py-4 text-muted-foreground">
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
