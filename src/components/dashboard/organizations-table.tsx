import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  MoreVertical,
  Building2,
  MapPin,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { getAllStats } from "@/store/statsRequests";
import { useState, useEffect } from "react";

interface Organization {
  _id: string;
  name: string;
  type: string;
  status: string;
  city: string;
  country: string;
  createdAt: string;
  subscriptionPlan?: {
    name: string;
    maxUsers: number;
  };
  userCount?: number;
}

export function OrganizationsTable() {
  const [loading, setLoading] = useState(true);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        const data = await getAllStats();

        // Transform organization data for display
        const orgData =
          data.organizations?.orgsByType?.map((item: any, index: number) => ({
            _id: `org-${index}`,
            name: `${item._id} Organization ${index + 1}`,
            type: item._id,
            status: "active",
            city: "Sample City",
            country: "Sample Country",
            createdAt: new Date().toISOString(),
            subscriptionPlan: {
              name: "Standard Plan",
              maxUsers: 50,
            },
            userCount: Math.floor(Math.random() * 50) + 1,
          })) || [];

        setOrganizations(orgData);
      } catch (err: any) {
        console.error("Error fetching organizations:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizations();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "suspended":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "suspended":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getCompletionPercentage = (org: Organization) => {
    if (!org.subscriptionPlan?.maxUsers || !org.userCount) return 0;
    return Math.min((org.userCount / org.subscriptionPlan.maxUsers) * 100, 100);
  };

  if (loading) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2 text-muted-foreground">
              Loading organizations...
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gray-200">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Organizations
            </CardTitle>
            <div className="text-sm text-gray-500 flex items-center mt-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2" />
              {
                organizations.filter((org) => org.status === "active").length
              }{" "}
              active this month
            </div>
          </div>
          <Button variant="ghost" size="sm">
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  ORGANIZATION
                </th>
                <th className="px-6 py-3 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  TYPE
                </th>
                <th className="px-6 py-3 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  LOCATION
                </th>
                <th className="px-6 py-3 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  USERS
                </th>
                <th className="px-6 py-3 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  STATUS
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {organizations.map((org) => (
                <tr key={org._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center mr-3 bg-blue-100 text-blue-600">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-normal text-gray-900">
                          {org.name}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(org.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900 capitalize">
                      {org.type.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      <MapPin className="w-3 h-3 mr-1 text-gray-400" />
                      {org.city}, {org.country}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center">
                        <Users className="w-3 h-3 mr-1 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {org.userCount}/{org.subscriptionPlan?.maxUsers}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-sm text-gray-600 mr-2">
                          {getCompletionPercentage(org).toFixed(0)}%
                        </span>
                        <Progress
                          value={getCompletionPercentage(org)}
                          className="w-16 h-2"
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getStatusIcon(org.status)}
                      <span
                        className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(org.status)}`}
                      >
                        {org.status}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
