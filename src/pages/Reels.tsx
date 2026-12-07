import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Film,
  Plus,
  Trash2,
  SquarePen,
  Search,
  Check,
  X,
  Loader2,
} from "lucide-react";
import type { AppDispatch, RootState } from "@/store/store";
import {
  getReelList,
  createReel,
  updateReel,
  deleteReel,
  STATUS,
} from "@/store/reelSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const getProductImage = (p: any): string =>
  p?.variants?.[0]?.images?.[0]?.imageUrl || p?.images?.[0] || "";

export default function Reels() {
  const dispatch = useDispatch<AppDispatch>();
  const { reels, status, submitting } = useSelector(
    (state: RootState) => state.reel
  );
  const products = useSelector((state: RootState) => state.product.products);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReelId, setEditingReelId] = useState<string | null>(null);
  const [existingMedia, setExistingMedia] = useState<{
    thumbnail: string;
    video: string;
  }>({ thumbnail: "", video: "" });
  const [productSearch, setProductSearch] = useState("");
  const [formVar, setFormVar] = useState({
    products: [] as string[],
    thumbnail: null as File | null,
    video: null as File | null,
  });

  useEffect(() => {
    dispatch(getReelList());
  }, [dispatch]);

  if (status === STATUS.LOADING) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading reels...
        </p>
      </div>
    );
  }

  const toggleProduct = (id: string) => {
    setFormVar((prev) => {
      if (prev.products.includes(id)) {
        return { ...prev, products: prev.products.filter((p) => p !== id) };
      }
      if (prev.products.length >= 3) return prev;
      return { ...prev, products: [...prev.products, id] };
    });
  };

  const selectedProducts = products.filter((p: any) =>
    formVar.products.includes(p._id)
  );
  const filteredProducts = products.filter((p: any) =>
    (p.name || "").toLowerCase().includes(productSearch.toLowerCase())
  );

  const openAddModal = () => {
    setEditingReelId(null);
    setExistingMedia({ thumbnail: "", video: "" });
    setFormVar({ products: [], thumbnail: null, video: null });
    setProductSearch("");
    setIsModalOpen(true);
  };

  const openEditModal = (reel: any) => {
    setEditingReelId(reel._id);
    setExistingMedia({
      thumbnail: reel.thumbnail || "",
      video: reel.video || "",
    });
    setFormVar({
      products: (reel.products || []).map((p: any) =>
        typeof p === "string" ? p : p._id
      ),
      thumbnail: null,
      video: null,
    });
    setProductSearch("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!editingReelId && (!formVar.thumbnail || !formVar.video)) return;

    const fd = new FormData();
    fd.append("products", JSON.stringify(formVar.products));
    if (formVar.thumbnail) fd.append("thumbnail", formVar.thumbnail);
    if (formVar.video) fd.append("video", formVar.video);

    const ok = editingReelId
      ? await dispatch(updateReel(editingReelId, fd))
      : await dispatch(createReel(fd));
    if (ok) {
      setEditingReelId(null);
      setFormVar({ products: [], thumbnail: null, video: null });
      setProductSearch("");
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Film className="h-6 w-6 text-pink-500" />
            Reels
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage shoppable video reels.
          </p>
        </div>
        <Button onClick={openAddModal} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Reel
        </Button>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        {reels.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            No reels found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Sl. No</th>
                  <th className="px-6 py-3 font-medium">Thumbnail</th>
                  <th className="px-6 py-3 font-medium">Products</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reels.map((reel, idx) => (
                  <tr
                    key={reel._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-muted-foreground">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-4">
                      <img
                        src={reel.thumbnail}
                        alt={`Reel ${idx + 1}`}
                        className="h-14 w-10 rounded-lg object-cover border"
                      />
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {reel.products?.length
                        ? reel.products.map((p: any) => p.name).join(", ")
                        : "-"}
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(reel)}
                      >
                        <SquarePen className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => dispatch(deleteReel(reel._id))}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingReelId ? "Edit Reel" : "Add Reel"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-muted-foreground">
                  Products ({formVar.products.length}/3)
                </label>
              </div>
              {selectedProducts.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {selectedProducts.map((p: any) => {
                    const img = getProductImage(p);
                    return (
                      <span
                        key={p._id}
                        className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full border bg-muted/40 text-xs"
                      >
                        {img ? (
                          <img
                            src={img}
                            alt={p.name}
                            className="h-4 w-4 rounded-full object-cover shrink-0"
                          />
                        ) : null}
                        <span className="max-w-[140px] truncate">{p.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleProduct(p._id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : null}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products (max 3)..."
                  className="pl-8 h-8 text-xs"
                />
              </div>
              <div className="max-h-56 overflow-y-auto rounded-lg border divide-y">
                {filteredProducts.map((p: any) => {
                  const isSelected = formVar.products.includes(p._id);
                  const isDisabled = !isSelected && formVar.products.length >= 3;
                  const img = getProductImage(p);
                  return (
                    <div
                      key={p._id}
                      onClick={() => !isDisabled && toggleProduct(p._id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                        isDisabled
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer hover:bg-muted/50"
                      } ${isSelected ? "bg-primary/5" : ""}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {img ? (
                          <img
                            src={img}
                            alt={p.name}
                            className="h-6 w-6 rounded object-cover shrink-0"
                          />
                        ) : null}
                        <span className="truncate font-medium">{p.name}</span>
                      </div>
                      <span
                        className={`inline-flex items-center justify-center h-4 w-4 rounded-full shrink-0 ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "border text-muted-foreground"
                        }`}
                      >
                        {isSelected ? (
                          <Check className="h-2.5 w-2.5" />
                        ) : (
                          <Plus className="h-2.5 w-2.5" />
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Thumbnail Image {editingReelId ? "(Optional)" : "*"}
              </label>
              {(formVar.thumbnail || existingMedia.thumbnail) && (
                <img
                  src={
                    formVar.thumbnail
                      ? URL.createObjectURL(formVar.thumbnail)
                      : existingMedia.thumbnail
                  }
                  alt="Thumbnail preview"
                  className="h-28 w-20 rounded-lg object-cover border"
                />
              )}
              <Input
                type="file"
                accept="image/*"
                required={!editingReelId}
                onChange={(e) =>
                  setFormVar((prev) => ({
                    ...prev,
                    thumbnail: e.target.files?.[0] || null,
                  }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Reel Video {editingReelId ? "(Optional)" : "*"}
              </label>
              {(formVar.video || existingMedia.video) && (
                <video
                  src={
                    formVar.video
                      ? URL.createObjectURL(formVar.video)
                      : existingMedia.video
                  }
                  controls
                  className="h-40 w-full rounded-lg object-cover border bg-black"
                />
              )}
              <Input
                type="file"
                accept="video/*"
                required={!editingReelId}
                onChange={(e) =>
                  setFormVar((prev) => ({
                    ...prev,
                    video: e.target.files?.[0] || null,
                  }))
                }
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="gap-2">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {submitting ? "Saving..." : "Save Reel"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
