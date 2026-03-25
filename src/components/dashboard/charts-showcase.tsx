import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { getAllStats } from "@/store/statsRequests";
import { useState, useEffect } from "react";

export function ChartsShowcase() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getAllStats();
        setStats(data);
      } catch (err: any) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {[...Array(4)].map((_, index) => (
          <Card key={index} className="border-gray-200">
            <CardContent className="p-8 flex items-center justify-center h-[300px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <span className="ml-2 text-muted-foreground">Loading...</span>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Prepare real data for charts
  const userRegistrationData =
    stats?.users?.monthlyRegistrations?.map((item: any) => ({
      month: item._id?.slice(-2) || "",
      users: item.count || 0,
    })) || [];

  const requestTrendData =
    stats?.requests?.monthlyRequests?.map((item: any) => ({
      month: item._id?.slice(-2) || "",
      requests: item.count || 0,
    })) || [];

  const userRoleData =
    stats?.users?.usersByRole?.map((item: any) => ({
      name: item._id || "Unknown",
      value: item.count || 0,
      fill:
        item._id === "super_admin"
          ? "#22c55e"
          : item._id === "hosting_admin"
            ? "#0c0a09"
            : item._id === "service_provider"
              ? "#3b82f6"
              : "#f59e0b",
    })) || [];

  const orgTypeData =
    stats?.organizations?.orgsByType?.map((item: any) => ({
      category: item._id || "Unknown",
      count: item.count || 0,
    })) || [];

  const areaChartConfig = {
    users: {
      label: "User Registrations",
      color: "#22c55e",
    },
  };

  const lineChartConfig = {
    requests: {
      label: "Requests",
      color: "#0c0a09",
    },
  };

  const barChartConfig = {
    count: {
      label: "Organizations",
      color: "#22c55e",
    },
  };

  const pieChartConfig = {
    super_admin: {
      label: "Super Admin",
      color: "#22c55e",
    },
    hosting_admin: {
      label: "Hosting Admin",
      color: "#0c0a09",
    },
    service_provider: {
      label: "Service Provider",
      color: "#3b82f6",
    },
    hostel_staff: {
      label: "Hostel Staff",
      color: "#f59e0b",
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Area Chart */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            User Registration Trends
          </CardTitle>
          <p className="text-sm text-gray-500">Monthly user registrations</p>
        </CardHeader>
        <CardContent>
          <ChartContainer config={areaChartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={userRegistrationData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="month"
                  className="text-xs"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis className="text-xs" axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#22c55e"
                  strokeWidth={2}
                  fill="url(#colorUsers)"
                />
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Line Chart */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            Request Trends
          </CardTitle>
          <p className="text-sm text-gray-500">Monthly request patterns</p>
        </CardHeader>
        <CardContent>
          <ChartContainer config={lineChartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={requestTrendData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="month"
                  className="text-xs"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis className="text-xs" axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="requests"
                  stroke="#0c0a09"
                  strokeWidth={3}
                  dot={{ fill: "#0c0a09", strokeWidth: 2, r: 4 }}
                  activeDot={{
                    r: 6,
                    stroke: "#0c0a09",
                    strokeWidth: 2,
                    fill: "#fff",
                  }}
                />
                <ChartLegend content={<ChartLegendContent />} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Pie Chart */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            User Role Distribution
          </CardTitle>
          <p className="text-sm text-gray-500">Users by role type</p>
        </CardHeader>
        <CardContent>
          <ChartContainer config={pieChartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Pie
                  data={userRoleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {userRoleData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Bar Chart */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            Organizations by Type
          </CardTitle>
          <p className="text-sm text-gray-500">
            Organization type distribution
          </p>
        </CardHeader>
        <CardContent>
          <ChartContainer config={barChartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={orgTypeData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="category"
                  className="text-xs"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis className="text-xs" axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="count"
                  fill="#22c55e"
                  radius={[4, 4, 0, 0]}
                  name="Organizations"
                />
                <ChartLegend content={<ChartLegendContent />} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
