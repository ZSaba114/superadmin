import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ArrowUp, ArrowDown, Eye, FileX } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchBar } from "@/components/ui/searchbar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  getAdminRequests,
  transformRequestForTable,
  type AdminRequest,
  type GetRequestsParams,
} from "@/store/adminRequests";
import { useNavigate } from "react-router-dom";
import { ExportButton } from "@/components/ui/export-button";

type SortField = "name" | "organisation" | "status" | "requestedAt";
type SortDirection = "asc" | "desc";
type FilterStatus = "all" | "pending" | "approved" | "rejected" | "blocked";

interface TransformedRequest {
  id: string;
  name: string;
  email: string;
  role: string;
  organisation: string;
  country: string;
  status: "pending" | "approved" | "rejected" | "blocked";
  requestedAt: string;
  avatar: string;
  originalRequest: AdminRequest;
}

export default function OrganisationRequests() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [sortField, setSortField] = useState<SortField>("requestedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [requests, setRequests] = useState<TransformedRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRequests, setTotalRequests] = useState(0);
  const itemsPerPage = 5;

  // API call function
  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: GetRequestsParams = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchQuery || undefined,
        status:
          statusFilter === "all"
            ? undefined
            : statusFilter === "pending"
              ? "in_progress"
              : statusFilter === "approved"
                ? "accepted"
                : statusFilter === "rejected"
                  ? "refused"
                  : statusFilter === "blocked"
                    ? "blocked"
                    : "in_progress",
        sortBy:
          sortField === "requestedAt"
            ? "createdAt"
            : sortField === "name"
              ? "firstName"
              : sortField === "organisation"
                ? "companyName"
                : sortField,
        sortOrder: sortDirection,
      };

      const response = await getAdminRequests(params);

      const transformedRequests = response.data.requests.map(
        (req) => transformRequestForTable(req) as TransformedRequest,
      );
      setRequests(transformedRequests);
      setTotalPages(response.data.pagination.totalPages);
      setTotalRequests(response.data.pagination.totalRequests);
    } catch (err: any) {
      console.error("Error fetching admin requests:", err);

      // Handle specific auth errors
      if (err.message?.includes("Authentication required")) {
        setError("Your session has expired. Please log in again.");
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = "/auth/sign-in";
        }, 2000);
      } else if (err.message?.includes("Access denied")) {
        setError("Access denied. Super admin privileges required.");
        // Redirect to unauthorized page
        setTimeout(() => {
          window.location.href = "/403";
        }, 2000);
      } else {
        setError(err.response?.data?.message || "Failed to fetch requests");
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when dependencies change
  useEffect(() => {
    fetchRequests();
  }, [currentPage, statusFilter, searchQuery, sortField, sortDirection]);

  // Handle view details
  const handleViewDetails = (requestId: string) => {
    navigate(`/organisation-requests/${requestId}`);
  };

  // Client-side sorting for display
  const sortedRequests = useMemo(() => {
    const sorted = [...requests];

    sorted.sort((a, b) => {
      let aValue: string | number = a[sortField];
      let bValue: string | number = b[sortField];

      if (sortField === "requestedAt") {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [requests, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
    return sortDirection === "asc" ? (
      <ArrowUp className="w-4 h-4" />
    ) : (
      <ArrowDown className="w-4 h-4" />
    );
  };

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <div className="space-y-6">
        {/* Error Display */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-red-800">
                <span className="font-medium">Error:</span>
                <span>{error}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 max-w-md">
            <SearchBar
              placeholder="Search by name, email, or organisation..."
              onSearch={setSearchQuery}
            />
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-sm text-muted-foreground">Status:</span>
            <Select
              value={statusFilter}
              onValueChange={(value: FilterStatus) => setStatusFilter(value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
              </SelectContent>
            </Select>
            <ExportButton
              exportDataConfig={{
                title: "Organization Requests List",
                columns: [
                  { key: "name", label: "Requester Name" },
                  { key: "email", label: "Email" },
                  { key: "organisation", label: "Organization" },
                  { key: "country", label: "Country" },
                  { key: "status", label: "Status" },
                  { key: "requestedAt", label: "Requested At" },
                ],
                data: sortedRequests.map((request) => ({
                  ...request,
                  name: request.name,
                  email: request.email,
                  organisation: request.organisation,
                  country: request.country,
                  status: request.status,
                  requestedAt: request.requestedAt,
                })),
                metadata: {
                  totalRecords: totalRequests,
                  filters: {
                    status: statusFilter,
                    search: searchQuery,
                  },
                },
              }}
              disabled={loading || requests.length === 0}
              showExcelOnly={true}
            />
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <Card className="border-stone-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <span className="ml-2 text-muted-foreground">
                  Loading organisation requests...
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Admin Requests Table - Only show when not loading */}
        {!loading && (
          <Card className="border-stone-200">
            <CardContent className="p-0">
              {sortedRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <FileX className="w-12 h-12 text-stone-400 mb-4" />
                  <h3 className="text-lg font-semibold text-stone-900 mb-2">
                    No Organisation Requests Found
                  </h3>
                  <p className="text-stone-600 text-center mb-4">
                    {searchQuery || statusFilter !== "all"
                      ? "No organisation requests match your current filters. Try adjusting your search or filters."
                      : "No organisation requests have been submitted yet."}
                  </p>
                  {(searchQuery || statusFilter !== "all") && (
                    <Button
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("all");
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort("name")}
                        >
                          <div className="flex items-center gap-1">
                            REQUESTER
                            {getSortIcon("name")}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort("organisation")}
                        >
                          <div className="flex items-center gap-1">
                            organisation
                            {getSortIcon("organisation")}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort("status")}
                        >
                          <div className="flex items-center gap-1">
                            STATUS
                            {getSortIcon("status")}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort("requestedAt")}
                        >
                          <div className="flex items-center gap-1">
                            REQUESTED
                            {getSortIcon("requestedAt")}
                          </div>
                        </TableHead>
                        <TableHead>ACTION</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedRequests.map((request: TransformedRequest) => (
                        <TableRow key={request.id}>
                          <TableCell>
                            <div>
                              <div className="text-sm font-normal text-foreground">
                                {request.name}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {request.email}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-foreground">
                              {request.organisation}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {request.country}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                request.status === "pending"
                                  ? "default"
                                  : "secondary"
                              }
                              className={cn(
                                request.status === "pending"
                                  ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                                  : request.status === "approved"
                                    ? "bg-green-100 text-green-800 hover:bg-green-100"
                                    : request.status === "rejected"
                                      ? "bg-red-100 text-red-800 hover:bg-red-100"
                                      : request.status === "blocked"
                                        ? "bg-gray-100 text-gray-800 hover:bg-gray-100"
                                        : "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
                              )}
                            >
                              {request.status === "pending" && "Pending"}
                              {request.status === "approved" && "Approved"}
                              {request.status === "rejected" && "Rejected"}
                              {request.status === "blocked" && "Blocked"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {request.requestedAt}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                variant="info"
                                size="sm"
                                onClick={() => handleViewDetails(request.id)}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View Details
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Pagination - Only show when not loading */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}

        {/* Results count - Only show when not loading */}
        {!loading && (
          <div className="text-sm text-muted-foreground text-center">
            Showing {requests.length} of {totalRequests} results
          </div>
        )}
      </div>
    </div>
  );
}
