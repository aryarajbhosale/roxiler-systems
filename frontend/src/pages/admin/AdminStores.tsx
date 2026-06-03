import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Store } from "lucide-react";
import { storesApi, usersApi, type Store as StoreType, type User } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { StarRating } from "@/components/StarRating";

export function AdminStores() {
  const [stores, setStores] = useState<StoreType[]>([]);
  const [owners, setOwners] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    ownerId: "",
  });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await storesApi.list({ search, sortBy, sortOrder });
      setStores(res.data);
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, sortOrder]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    usersApi.list({ role: "STORE_OWNER", limit: "100" }).then((r) => setOwners(r.data));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await storesApi.create(form);
      setShowForm(false);
      setForm({ name: "", email: "", address: "", ownerId: "" });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create store");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <Input
            className="pl-9"
            placeholder="Search stores..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sm:w-36">
          <option value="name">Name</option>
          <option value="email">Email</option>
          <option value="createdAt">Created</option>
        </Select>
        <Select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="sm:w-28">
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </Select>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" />
          Add Store
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card>
            <form onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="sm:col-span-2">
                <Label>Address</Label>
                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
              </div>
              <div className="sm:col-span-2">
                <Label>Owner</Label>
                <Select value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })} required>
                  <option value="">Select store owner</option>
                  {owners.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.email})
                    </option>
                  ))}
                </Select>
              </div>
              {error && <p className="text-sm text-red-400 sm:col-span-2">{error}</p>}
              <Button type="submit" className="w-fit">Create Store</Button>
            </form>
          </Card>
        </motion.div>
      )}

      <div className="glass overflow-hidden rounded-xl">
        <div className="overflow-x-auto max-h-[60vh]">
          <table className="w-full text-sm sticky-table">
            <thead>
              <tr className="border-b border-white/10 text-left text-zinc-400">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium hidden lg:table-cell">Address</th>
                <th className="p-4 font-medium">Rating</th>
                <th className="p-4 font-medium hidden md:table-cell">Owner Avg</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={5} className="p-4">
                        <Skeleton className="h-6 w-full" />
                      </td>
                    </tr>
                  ))
                : stores.map((s) => (
                    <tr key={s.id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="p-4 font-medium">{s.name}</td>
                      <td className="p-4 text-zinc-400">{s.email}</td>
                      <td className="p-4 text-zinc-500 hidden lg:table-cell max-w-xs truncate">{s.address}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <StarRating value={Math.round(s.averageRating)} readonly size="sm" />
                          <span className="text-zinc-400">{s.averageRating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell text-zinc-400">
                        {(s.ownerAverageRating ?? s.averageRating).toFixed(1)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        {!loading && stores.length === 0 && (
          <EmptyState icon={Store} title="No stores" description="Create a store or adjust your search." />
        )}
      </div>
    </div>
  );
}
