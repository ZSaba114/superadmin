import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  UserX,
  Edit,
  CheckCircle,
  Mail,
  Phone,
} from "lucide-react";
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
  getAllUsers,
  updateUserStatus,
  transformUserForTable,
  type User,
  type GetUsersParams,
} from "@/store/userRequests";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type SortField =
  | "name"
  | "email"
  | "role"
  | "status"
  | "lastLogin"
  | "createdAt";
type SortDirection = "asc" | "desc";
type FilterRole =
  | "all"
  | "super_admin"
  | "hosting_admin"
  | "service_provider"
  | "hostel_staff"
  | "guest";

interface TransformedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "pending" | "active" | "rejected" | "suspended" | "archived";
  lastLogin: string;
  createdAt: string;
  avatar: string;
  phoneNumber: string;
  address: string;
  dateOfBirth: string;
  isVerified: boolean;
  isPhoneVerified: boolean;
  originalUser: User;
}

export default function ArchivedUsers() {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<FilterRole>("all");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [users, setUsers] = useState<TransformedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const itemsPerPage = 5;

  // Modal states
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<TransformedUser | null>(
    null,
  );
  const [actionLoading, setActionLoading] = useState(false);

  // API call function
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: GetUsersParams = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchQuery || undefined,
        status: "archived", // Always filter for archived users
        role: roleFilter === "all" ? undefined : roleFilter,
        sortBy:
          sortField === "name"
            ? "firstName"
            : sortField === "lastLogin"
              ? "lastLogin"
              : sortField === "createdAt"
                ? "createdAt"
                : sortField,
        sortOrder: sortDirection,
      };

      const response = await getAllUsers(params);

      const transformedUsers = response.data.users.map(
        (user) => transformUserForTable(user) as TransformedUser,
      );
      setUsers(transformedUsers);
      setTotalPages(response.data.pagination.totalPages);
      setTotalUsers(response.data.pagination.totalUsers);
    } catch (err: any) {
      console.error("Error fetching archived users:", err);

      // Handle specific auth errors
      if (err.message?.includes("Authentication required")) {
        setError("Your session has expired. Please log in again.");
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/auth/sign-in`;
        }, 2000);
      } else if (err.message?.includes("Access denied")) {
        setError("Access denied. Super admin privileges required.");
        // Redirect to unauthorized page
        setTimeout(() => {
          window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/403`;
        }, 2000);
      } else {
        setError(
          err.response?.data?.message || "Failed to fetch archived users",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when dependencies change
  useEffect(() => {
    fetchUsers();
  }, [currentPage, roleFilter, searchQuery, sortField, sortDirection]);

  // Reset to page 1 when filters, search, or sorting changes
  useEffect(() => {
    setCurrentPage(1);
  }, [roleFilter, searchQuery, sortField, sortDirection]);

  // Handle view details
  const handleViewDetails = (userId: string) => {
    navigate(`/archive/users/${userId}`);
  };

  // Handle edit user
  const handleEditUser = (userId: string) => {
    navigate(`/archive/users/${userId}?edit=true`);
  };

  // Handle restore user
  const handleRestoreUser = (user: TransformedUser) => {
    setSelectedUser(user);
    setShowRestoreModal(true);
  };

  // Confirm actions
  const confirmRestore = async () => {
    if (!selectedUser) return;

    try {
      setActionLoading(true);
      setShowRestoreModal(false);

      const response = await updateUserStatus(selectedUser.id, "active");

      if (response.success) {
        success({
          title: "User Restored",
          description: `${selectedUser.name} has been restored successfully.`,
        });
        fetchUsers(); // Refresh list
      } else {
        throw new Error(response.message || "Failed to restore user");
      }
    } catch (err: any) {
      toastError({
        title: "Restore Failed",
        description: err.message || "Failed to restore user",
      });
    } finally {
      setActionLoading(false);
      setSelectedUser(null);
    }
  };

  // Client-side sorting for display
  const sortedUsers = useMemo(() => {
    const sorted = [...users];

    sorted.sort((a, b) => {
      let aValue: string | number = a[sortField];
      let bValue: string | number = b[sortField];

      if (sortField === "lastLogin" || sortField === "createdAt") {
        aValue = new Date(a.originalUser[sortField]).getTime();
        bValue = new Date(b.originalUser[sortField]).getTime();
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [users, sortField, sortDirection]);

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

  const getRoleDisplay = (role: string) => {
    switch (role) {
      case "super_admin":
        return "Super Admin";
      case "hosting_admin":
        return "Hosting Admin";
      case "service_provider":
        return "Service Provider";
      case "hostel_staff":
        return "Hostel Staff";
      case "guest":
        return "Guest";
      default:
        return role;
    }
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
              placeholder="Search archived users by name, email, or phone..."
              onSearch={setSearchQuery}
            />
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-sm text-muted-foreground">Role:</span>
            <Select
              value={roleFilter}
              onValueChange={(value: FilterRole) => setRoleFilter(value)}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
                <SelectItem value="hosting_admin">Hosting Admin</SelectItem>
                <SelectItem value="service_provider">
                  Service Provider
                </SelectItem>
                <SelectItem value="hostel_staff">Hostel Staff</SelectItem>
                <SelectItem value="guest">Guest</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <Card className="border-stone-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <span className="ml-2 text-muted-foreground">
                  Loading archived users...
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Users Table - Only show when not loading */}
        {!loading && (
          <Card className="border-stone-200">
            <CardContent className="p-0">
              {sortedUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <UserX className="w-12 h-12 text-stone-400 mb-4" />
                  <h3 className="text-lg font-semibold text-stone-900 mb-2">
                    No Archived Users Found
                  </h3>
                  <p className="text-stone-600 text-center mb-4">
                    {searchQuery || roleFilter !== "all"
                      ? "No archived users match your current filters. Try adjusting your search or filters."
                      : "No users have been archived yet."}
                  </p>
                  {(searchQuery || roleFilter !== "all") && (
                    <Button
                      onClick={() => {
                        setSearchQuery("");
                        setRoleFilter("all");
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
                            USER
                            {getSortIcon("name")}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort("role")}
                        >
                          <div className="flex items-center gap-1">
                            ROLE
                            {getSortIcon("role")}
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
                          onClick={() => handleSort("lastLogin")}
                        >
                          <div className="flex items-center gap-1">
                            LAST LOGIN
                            {getSortIcon("lastLogin")}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort("createdAt")}
                        >
                          <div className="flex items-center gap-1">
                            JOINED
                            {getSortIcon("createdAt")}
                          </div>
                        </TableHead>
                        <TableHead>ACTION</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedUsers.map((user: TransformedUser) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center">
                              <Avatar className="w-10 h-10">
                                <AvatarImage
                                  src={user.avatar}
                                  alt={user.name}
                                />
                                <AvatarFallback>
                                  {user.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="ml-4">
                                <div className="text-sm font-normal text-foreground">
                                  {user.name}
                                </div>
                                <a
                                  href={`mailto:${user.email}`}
                                  className="text-sm text-muted-foreground hover:text-primary hover:underline transition-colors flex items-center gap-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Mail className="w-3 h-3" />
                                  {user.email}
                                </a>
                                {user.phoneNumber && (
                                  <a
                                    href={`tel:${user.phoneNumber}`}
                                    className="text-xs text-muted-foreground hover:text-primary hover:underline transition-colors flex items-center gap-1"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Phone className="w-3 h-3" />
                                    {user.phoneNumber}
                                  </a>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-foreground">
                              {getRoleDisplay(user.role)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {user.isVerified ? "✓ Verified" : "Not verified"}
                              {user.isPhoneVerified && " | ✓ Phone"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">
                              Archived
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {user.lastLogin}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {user.createdAt}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {/* View Details */}
                              <Button
                                variant="info"
                                size="sm"
                                onClick={() => handleViewDetails(user.id)}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>

                              {/* Edit */}
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleEditUser(user.id)}
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
                              </Button>

                              {/* Restore */}
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleRestoreUser(user)}
                                disabled={actionLoading}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Restore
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
            Showing {users.length} of {totalUsers} archived users
          </div>
        )}
      </div>

      {/* Restore Confirmation Modal */}
      <Dialog open={showRestoreModal} onOpenChange={setShowRestoreModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to restore this user? This action will:
            </p>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-2 ml-4">
              <li>
                Restore user <strong>{selectedUser?.name}</strong>
              </li>
              <li>User will be moved to active status</li>
              <li>User will be able to access the system again</li>
              <li>This action can be reversed by archiving the user</li>
            </ul>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowRestoreModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={confirmRestore}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-green-600 border-t-transparent border-r-green-600"></div>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Restore User
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}
