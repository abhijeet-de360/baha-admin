import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LayoutTemplate, Plus, Search, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AppDispatch, RootState } from "@/store/store";
import {
  getHomePageBuilder,
  updateHomePageBuilder,
  STATUS,
} from "@/store/homePageBuilderSlice";

const getId = (item: any): string =>
  typeof item === "string" ? item : item?._id || "";

const getProductImage = (product: any): string =>
  product?.variants?.[0]?.images?.[0]?.imageUrl || product?.images?.[0] || "";

const getProductPrice = (product: any): number | null => {
  const firstOpt = product?.variants?.[0]?.options?.[0];
  const val = firstOpt?.discountPrice ?? firstOpt?.price ?? product?.price;
  return typeof val === "number" ? val : null;
};

export default function HomePageBuilder() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, status, saving } = useSelector(
    (state: RootState) => state.homePageBuilder
  );
  const products = useSelector((state: RootState) => state.product.products);
  const categories = useSelector(
    (state: RootState) => state.category.categories
  );
  const subCategories = useSelector(
    (state: RootState) => state.subCategory.subCategories
  );

  const [titleLine1, setTitleLine1] = useState("Arrivals for");
  const [titleLine2, setTitleLine2] = useState("New Born Baby's");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  // Section 2 state
  const [sec2TitleLine1, setSec2TitleLine1] = useState("Cord Sets");
  const [sec2TitleLine2, setSec2TitleLine2] = useState("Collections");
  const [sec2Categories, setSec2Categories] = useState<string[]>([]);
  const [sec2SubCategories, setSec2SubCategories] = useState<string[]>([]);

  // Section 3 state
  const [sec3TitleLine1, setSec3TitleLine1] = useState("Summer");
  const [sec3TitleLine2, setSec3TitleLine2] = useState("Collection's");
  const [sec3Categories, setSec3Categories] = useState<string[]>([]);
  const [sec3SubCategories, setSec3SubCategories] = useState<string[]>([]);

  useEffect(() => {
    dispatch(getHomePageBuilder());
  }, [dispatch]);

  useEffect(() => {
    if (!data) return;
    if (data.section1) {
      setTitleLine1(data.section1.titleLine1 || "Arrivals for");
      setTitleLine2(data.section1.titleLine2 || "New Born Baby's");
      setSelectedIds((data.section1.products || []).map(getId).filter(Boolean));
    }
    if (data.section2) {
      setSec2TitleLine1(data.section2.titleLine1 || "Cord Sets");
      setSec2TitleLine2(data.section2.titleLine2 || "Collections");
      setSec2Categories(
        (data.section2.categories || []).map(getId).filter(Boolean)
      );
      setSec2SubCategories(
        (data.section2.subCategories || []).map(getId).filter(Boolean)
      );
    }
    if (data.section3) {
      setSec3TitleLine1(data.section3.titleLine1 || "Summer");
      setSec3TitleLine2(data.section3.titleLine2 || "Collection's");
      setSec3Categories(
        (data.section3.categories || []).map(getId).filter(Boolean)
      );
      setSec3SubCategories(
        (data.section3.subCategories || []).map(getId).filter(Boolean)
      );
    }
  }, [data]);

  if (status === STATUS.LOADING) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading home page builder...
        </p>
      </div>
    );
  }

  const selectedProducts = products.filter((p: any) =>
    selectedIds.includes(p._id)
  );

  const filteredProducts = products.filter((p: any) =>
    (p.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const availableSec2SubCategories = subCategories.filter((sub: any) =>
    sec2Categories.includes(getId(sub.category))
  );

  const toggleSec2Category = (catId: string) => {
    setSec2Categories((prev) => {
      const next = prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId];
      const allowedSubs = new Set(
        subCategories
          .filter((sub: any) => next.includes(getId(sub.category)))
          .map((sub: any) => sub._id)
      );
      setSec2SubCategories((subs) => subs.filter((s) => allowedSubs.has(s)));
      return next;
    });
  };

  const toggleSec2SubCategory = (subId: string) => {
    setSec2SubCategories((prev) =>
      prev.includes(subId)
        ? prev.filter((s) => s !== subId)
        : [...prev, subId]
    );
  };

  const availableSec3SubCategories = subCategories.filter((sub: any) =>
    sec3Categories.includes(getId(sub.category))
  );

  const toggleSec3Category = (catId: string) => {
    setSec3Categories((prev) => {
      const next = prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId];
      const allowedSubs = new Set(
        subCategories
          .filter((sub: any) => next.includes(getId(sub.category)))
          .map((sub: any) => sub._id)
      );
      setSec3SubCategories((subs) => subs.filter((s) => allowedSubs.has(s)));
      return next;
    });
  };

  const toggleSec3SubCategory = (subId: string) => {
    setSec3SubCategories((prev) =>
      prev.includes(subId)
        ? prev.filter((s) => s !== subId)
        : [...prev, subId]
    );
  };

  const handleSave = () => {
    dispatch(
      updateHomePageBuilder({
        section1: {
          titleLine1,
          titleLine2,
          products: selectedIds,
        },
        section2: {
          titleLine1: sec2TitleLine1,
          titleLine2: sec2TitleLine2,
          categories: sec2Categories,
          subCategories: sec2SubCategories,
        },
        section3: {
          titleLine1: sec3TitleLine1,
          titleLine2: sec3TitleLine2,
          categories: sec3Categories,
          subCategories: sec3SubCategories,
        },
      })
    );
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <LayoutTemplate className="h-6 w-6 text-violet-500" />
            Home Page Builder
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure homepage sections, their titles, and featured products.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* Section 1 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Section 1</Badge>
              <CardTitle className="text-lg">
                {titleLine1} {titleLine2}
              </CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              {selectedProducts.length} products selected
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Title Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Title Line 1
              </label>
              <Input
                value={titleLine1}
                onChange={(e) => setTitleLine1(e.target.value)}
                placeholder="e.g. Arrivals for"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Title Line 2 (Highlighted)
              </label>
              <Input
                value={titleLine2}
                onChange={(e) => setTitleLine2(e.target.value)}
                placeholder="e.g. New Born Baby's"
              />
            </div>
          </div>

          {/* Compact Product Selection */}
          <div className="space-y-3 pt-2 border-t">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">
                Products ({selectedProducts.length})
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search & click to add/remove..."
                  className="pl-8 h-8 text-xs"
                />
              </div>
            </div>

            {/* Selected Chips */}
            {selectedProducts.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedProducts.map((product: any) => {
                  const img = getProductImage(product);
                  const price = getProductPrice(product);
                  return (
                    <div
                      key={product._id}
                      className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border bg-muted/40 text-xs"
                    >
                      {img ? (
                        <img
                          src={img}
                          alt={product.name}
                          className="h-5 w-5 rounded-full object-cover shrink-0"
                        />
                      ) : null}
                      <span className="font-medium max-w-[160px] truncate">
                        {product.name}
                      </span>
                      {price !== null ? (
                        <span className="text-muted-foreground">₹{price}</span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => toggleProduct(product._id)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                        title="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No products selected yet.
              </p>
            )}

            {/* Compact Scrollable Picker List (2 per row) */}
            <div className="max-h-48 overflow-y-auto rounded-lg border p-2 grid grid-cols-1 md:grid-cols-2 gap-2">
              {filteredProducts.map((product: any) => {
                const isSelected = selectedIds.includes(product._id);
                const img = getProductImage(product);
                const price = getProductPrice(product);
                return (
                  <div
                    key={product._id}
                    onClick={() => toggleProduct(product._id)}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border cursor-pointer text-xs transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {img ? (
                        <img
                          src={img}
                          alt={product.name}
                          className="h-7 w-7 rounded object-cover shrink-0"
                        />
                      ) : null}
                      <span className="font-medium truncate">
                        {product.name}
                      </span>
                      {price !== null ? (
                        <span className="text-muted-foreground shrink-0">
                          ₹{price}
                        </span>
                      ) : null}
                    </div>
                    <span
                      className={`inline-flex items-center justify-center h-5 w-5 rounded-full shrink-0 ${
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "border text-muted-foreground"
                      }`}
                    >
                      {isSelected ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Plus className="h-3 w-3" />
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Section 2</Badge>
              <CardTitle className="text-lg">
                {sec2TitleLine1} {sec2TitleLine2}
              </CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              Select categories and sub categories to display products from.
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Title Line 1
              </label>
              <Input
                value={sec2TitleLine1}
                onChange={(e) => setSec2TitleLine1(e.target.value)}
                placeholder="e.g. Cord Sets"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Title Line 2 (Highlighted)
              </label>
              <Input
                value={sec2TitleLine2}
                onChange={(e) => setSec2TitleLine2(e.target.value)}
                placeholder="e.g. Collections"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Categories ({sec2Categories.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = sec2Categories.includes(cat._id);
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => toggleSec2Category(cat._id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background hover:bg-muted/50"
                      }`}
                    >
                      {active ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Plus className="h-3 w-3" />
                      )}
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Sub Categories ({sec2SubCategories.length} selected)
              </label>
              {availableSec2SubCategories.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Select at least one category first.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableSec2SubCategories.map((sub: any) => {
                    const active = sec2SubCategories.includes(sub._id);
                    return (
                      <button
                        key={sub._id}
                        type="button"
                        onClick={() => toggleSec2SubCategory(sub._id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "bg-background hover:bg-muted/50"
                        }`}
                      >
                        {active ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Plus className="h-3 w-3" />
                        )}
                        {sub.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 3 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Section 3</Badge>
              <CardTitle className="text-lg">
                {sec3TitleLine1} {sec3TitleLine2}
              </CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              Select categories and sub categories to display products from.
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Title Line 1
              </label>
              <Input
                value={sec3TitleLine1}
                onChange={(e) => setSec3TitleLine1(e.target.value)}
                placeholder="e.g. Summer"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Title Line 2 (Highlighted)
              </label>
              <Input
                value={sec3TitleLine2}
                onChange={(e) => setSec3TitleLine2(e.target.value)}
                placeholder="e.g. Collection's"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Categories ({sec3Categories.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = sec3Categories.includes(cat._id);
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => toggleSec3Category(cat._id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background hover:bg-muted/50"
                      }`}
                    >
                      {active ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Plus className="h-3 w-3" />
                      )}
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Sub Categories ({sec3SubCategories.length} selected)
              </label>
              {availableSec3SubCategories.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Select at least one category first.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableSec3SubCategories.map((sub: any) => {
                    const active = sec3SubCategories.includes(sub._id);
                    return (
                      <button
                        key={sub._id}
                        type="button"
                        onClick={() => toggleSec3SubCategory(sub._id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "bg-background hover:bg-muted/50"
                        }`}
                      >
                        {active ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Plus className="h-3 w-3" />
                        )}
                        {sub.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
