import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, Store } from "lucide-react";
import { storesApi } from "@/lib/api";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { StarRating } from "@/components/StarRating";

interface RatingRow {
  id: string;
  rating: number;
  createdAt: string;
  user: { id: string; name: string; email: string };
}

export function OwnerDashboard() {
  const [data, setData] = useState<{
    store: { name: string; email: string; address: string } | null;
    averageRating: number;
    ratingCount: number;
    ratings: RatingRow[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storesApi
      .ownerDashboard()
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full max-w-md" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data?.store) {
    return (
      <EmptyState
        icon={Store}
        title="No store assigned"
        description="Contact an administrator to link your account to a store."
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader>
              <CardDescription>Your store</CardDescription>
              <CardTitle>{data.store.name}</CardTitle>
              <p className="text-sm text-zinc-500 mt-2">{data.store.address}</p>
              <p className="text-sm text-zinc-500">{data.store.email}</p>
            </CardHeader>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardDescription>Average rating</CardDescription>
                <CardTitle className="text-4xl mt-2 flex items-center gap-3">
                  {data.averageRating.toFixed(1)}
                  <Star className="w-8 h-8 text-amber-400 fill-amber-400" />
                </CardTitle>
                <p className="text-sm text-zinc-500 mt-1">
                  {data.ratingCount} total ratings
                </p>
              </div>
              <StarRating
                value={Math.round(data.averageRating)}
                readonly
              />
            </CardHeader>
          </Card>
        </motion.div>
      </div>

      <div className="glass overflow-hidden rounded-xl">
        <div className="p-4 border-b border-white/10">
          <h2 className="font-semibold">Customer ratings</h2>
        </div>
        <div className="overflow-x-auto max-h-[50vh]">
          <table className="w-full text-sm sticky-table">
            <thead>
              <tr className="border-b border-white/10 text-left text-zinc-400">
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Rating</th>
                <th className="p-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.ratings.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-500">
                    No ratings yet
                  </td>
                </tr>
              ) : (
                data.ratings.map((r) => (
                  <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-4 font-medium">{r.user.name}</td>
                    <td className="p-4 text-zinc-400">{r.user.email}</td>
                    <td className="p-4">
                      <StarRating value={r.rating} readonly size="sm" />
                    </td>
                    <td className="p-4 text-zinc-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
