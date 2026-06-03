import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Search, Store } from "lucide-react";
import { ratingsApi, storesApi, type Store as StoreType } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { StarRating } from "@/components/StarRating";

export function UserStores() {
  const [stores, setStores] = useState<StoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [address, setAddress] = useState("");
  const [pending, setPending] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.name = search;
      if (address) params.address = address;
      if (search && !address) params.search = search;
      const res = await storesApi.public(params);
      setStores(res.data);
      const initial: Record<string, number> = {};
      res.data.forEach((s) => {
        if (s.myRating) initial[s.id] = s.myRating;
      });
      setPending(initial);
    } finally {
      setLoading(false);
    }
  }, [search, address]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleRate = async (storeId: string) => {
    const rating = pending[storeId];
    if (!rating) return;
    setSaving(storeId);
    try {
      const store = stores.find((s) => s.id === storeId);
      if (store?.myRating) {
        await ratingsApi.update(storeId, rating);
      } else {
        await ratingsApi.submit(storeId, rating);
      }
      await load();
    } catch {
      /* toast could go here */
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <Input
            className="pl-9"
            placeholder="Search by store name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <Input
            className="pl-9"
            placeholder="Filter by address..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : stores.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No stores found"
          description="Try a different search term or clear your filters."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {stores.map((store, i) => (
            <motion.div
              key={store.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="line-clamp-2">{store.name}</CardTitle>
                  <CardDescription className="flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    {store.address}
                  </CardDescription>
                </CardHeader>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">Overall rating</span>
                    <div className="flex items-center gap-2">
                      <StarRating
                        value={Math.round(store.averageRating)}
                        readonly
                        size="sm"
                      />
                      <span className="font-medium">{store.averageRating.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <p className="text-sm text-zinc-500 mb-2">
                      {store.myRating ? "Your rating (edit)" : "Rate this store"}
                    </p>
                    <div className="flex items-center justify-between gap-4">
                      <StarRating
                        value={pending[store.id] ?? store.myRating ?? 0}
                        onChange={(v) =>
                          setPending((p) => ({ ...p, [store.id]: v }))
                        }
                      />
                      <Button
                        size="sm"
                        disabled={
                          saving === store.id ||
                          !(pending[store.id] ?? store.myRating)
                        }
                        onClick={() => handleRate(store.id)}
                      >
                        {saving === store.id
                          ? "Saving..."
                          : store.myRating
                            ? "Update"
                            : "Submit"}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
