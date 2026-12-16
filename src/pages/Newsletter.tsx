import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Mail, Loader2, Download } from "lucide-react";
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

  const handleExportCsv = () => {
    if (!newsletters || newsletters.length === 0) return;
    const escapeCsv = (val: unknown) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = ["#", "Email", "Subscribed At"];
    const rows = newsletters.map((item, idx) => [
      idx + 1,
      item.email || "",
      item.createdAt ? new Date(item.createdAt).toISOString() : "",
    ]);
    const csvContent = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "newsletter-subscribers.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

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

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={newsletters.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm disabled:opacity-50 cursor-pointer self-start sm:self-auto"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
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
