import { Card, CardContent } from "@/components/ui/card";
import { MiniChart } from "./mini-chart";
import { getAllStats } from "@/store/statsRequests";
import {
  Bell,
  ShoppingCart,
  CreditCard,
  Plus,
  Package,
  Users,
  Building2,
  FileText,
  TrendingUp,
} from "lucide-react";
import { useState, useEffect } from "react";

interface StatsData {
  overview: {
    overview: {
      totalUsers: number;
      totalOrganizations: number;
      totalRequests: number;
      activeUsers: number;
      activeOrgs: number;
      pendingRequests: number;
    };
    thisMonth: {
      newUsers: number;
      newOrganizations: number;
      newRequests: number;
    };
  };
  users: {
    monthlyRegistrations: Array<{ _id: string; count: number }>;
  };
  organizations: {
    monthlyOrgs: Array<{ _id: string; count: number }>;
  };
  requests: {
    monthlyRequests: Array<{ _id: string; count: number }>;
  };
}

interface Stat {
  title: string;
  description: string;
  lastUpdate: string;
  chartData: number[];
  chartLabels: string[];
  value: number | string;
  icon: keyof typeof iconMap;
  iconColor: string;
}

const iconMap = {
  bell: Bell,
  "shopping-cart": ShoppingCart,
  "credit-card": CreditCard,
  plus: Plus,
  package: Package,
  users: Users,
  building: Building2,
  fileText: FileText,
  trendingUp: TrendingUp,
};

export function StatsGrid() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getAllStats();
        setStats(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch statistics");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, index) => (
          <Card
            key={index}
            className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
          >
            <CardContent className="p-6 flex flex-col h-full items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <span className="mt-2 text-muted-foreground text-center">
                Loading...
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8 text-red-500">
        Error loading statistics: {error}
      </div>
    );
  }

  // Prepare stats data for display
  const statsData: Stat[] = [
    {
      title: "Total Users",
      description: `${stats?.overview?.thisMonth?.newUsers || 0} new this month`,
      lastUpdate: "Updated just now",
      chartData: stats?.users?.monthlyRegistrations?.map(
        (item) => item.count,
      ) || [0],
      chartLabels: stats?.users?.monthlyRegistrations?.map(
        (item) => item._id?.slice(-2) || "",
      ) || [""],
      value: stats?.overview?.overview?.totalUsers || 0,
      icon: "users",
      iconColor: "text-blue-500",
    },
    {
      title: "Active Organizations",
      description: `${stats?.overview?.thisMonth?.newOrganizations || 0} new this month`,
      lastUpdate: "Updated just now",
      chartData: stats?.organizations?.monthlyOrgs?.map(
        (item) => item.count,
      ) || [0],
      chartLabels: stats?.organizations?.monthlyOrgs?.map(
        (item) => item._id?.slice(-2) || "",
      ) || [""],
      value: stats?.overview?.overview?.activeOrgs || 0,
      icon: "building",
      iconColor: "text-green-500",
    },
    {
      title: "Pending Requests",
      description: `${stats?.overview?.thisMonth?.newRequests || 0} new this month`,
      lastUpdate: "Updated just now",
      chartData: stats?.requests?.monthlyRequests?.map(
        (item) => item.count,
      ) || [0],
      chartLabels: stats?.requests?.monthlyRequests?.map(
        (item) => item._id?.slice(-2) || "",
      ) || [""],
      value: stats?.overview?.overview?.pendingRequests || 0,
      icon: "fileText",
      iconColor: "text-orange-500",
    },
    {
      title: "Platform Growth",
      description: "Overall platform activity",
      lastUpdate: "Updated just now",
      chartData: [
        stats?.overview?.overview?.totalUsers || 0,
        stats?.overview?.overview?.totalOrganizations || 0,
        stats?.overview?.overview?.totalRequests || 0,
      ],
      chartLabels: ["Users", "Orgs", "Requests"],
      value: "+24%",
      icon: "trendingUp",
      iconColor: "text-purple-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Stats Cards */}
      {statsData.map((stat, index) => (
        <Card
          key={index}
          className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
        >
          <CardContent className="p-6 flex flex-col h-full">
            <div className="mb-2">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                  {stat.title}
                </h3>
                {stat.icon && (
                  <div className="flex items-center">
                    {stat.icon === "users" && (
                      <Users className={`${stat.iconColor} w-4 h-4`} />
                    )}
                    {stat.icon === "building" && (
                      <Building2 className={`${stat.iconColor} w-4 h-4`} />
                    )}
                    {stat.icon === "fileText" && (
                      <FileText className={`${stat.iconColor} w-4 h-4`} />
                    )}
                    {stat.icon === "trendingUp" && (
                      <TrendingUp className={`${stat.iconColor} w-4 h-4`} />
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-stone-900 dark:text-white">
                  {typeof stat.value === "number"
                    ? stat.value.toLocaleString()
                    : stat.value}
                </span>
                {stat.title !== "Platform Growth" && (
                  <span className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full font-normal">
                    +{Math.floor(Math.random() * 20 + 5)}%
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                {stat.description}
              </p>
            </div>

            <div className="flex-1 mb-4">
              <MiniChart
                data={stat.chartData}
                labels={stat.chartLabels}
                activeColor="#3b82f6"
              />
            </div>

            <div className="flex items-center text-xs text-stone-500 dark:text-stone-400">
              <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full mr-2" />
              {stat.lastUpdate}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
