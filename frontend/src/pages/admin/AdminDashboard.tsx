import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Store, Star, Users } from "lucide-react";
import { dashboardApi } from "@/lib/api";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminDashboard() {
  const [stats, setStats] = useState<{
    usersCount: number;
    storesCount: number;
    ratingsCount: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .stats()
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Users", value: stats?.usersCount, icon: Users, color: "text-indigo-400" },
    { label: "Stores", value: stats?.storesCount, icon: Store, color: "text-cyan-400" },
    { label: "Ratings", value: stats?.ratingsCount, icon: Star, color: "text-amber-400" },
  ];

  return (
    <div className="grid sm:grid-cols-3 gap-6">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardDescription>{card.label}</CardDescription>
                {loading ? (
                  <Skeleton className="h-9 w-16 mt-2" />
                ) : (
                  <CardTitle className="text-3xl mt-1">{card.value ?? 0}</CardTitle>
                )}
              </div>
              <card.icon className={`w-8 h-8 ${card.color} opacity-80`} />
            </CardHeader>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
