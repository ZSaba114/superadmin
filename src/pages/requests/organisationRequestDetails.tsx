import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  Check,
  X,
  Shield,
  Mail,
  Phone,
  Building,
  Calendar,
  FileText,
  User,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getRequestById,
  updateRequestStatus,
  transformRequestForTable,
  type AdminRequest,
} from "@/store/adminRequests";
import { approveRequest } from "@/store/organizationRequests";
import { useToast } from "@/hooks/use-toast";
import { ExportButton } from "@/components/ui/export-button";

export default function AdminRequestDetails() {
  const { requestId } = useParams<{ requestId: string }>();
  const navigate = useNavigate();
  const [request, setRequest] = useState<AdminRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const { success, error: toastError } = useToast();

  // Fetch request details
  const fetchRequestDetails = async () => {
    if (!requestId) return;

    try {
      setLoading(true);
      setErrorState(null);
      const response = await getRequestById(requestId);
      setRequest(response.data);
    } catch (err: any) {
      console.error("Error fetching request details:", err);

      if (err.message?.includes("Authentication required")) {
        setErrorState("Your session has expired. Please log in again.");
        setTimeout(() => {
          window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/auth/sign-in`;
        }, 2000);
      } else if (err.message?.includes("Access denied")) {
        setErrorState("Access denied. Super admin privileges required.");
        setTimeout(() => {
          window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/403`;
        }, 2000);
      } else {
        setErrorState(
          err.response?.data?.message || "Failed to fetch request details",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequestDetails();
  }, [requestId]);

  // Handle rejection with reason
  const handleRejection = async () => {
    if (!requestId) return;

    if (!rejectionReason.trim()) {
      toastError({
        title: "Reason Required",
        description: "Please provide a reason for rejection.",
      });
      return;
    }

    try {
      setActionLoading(true);
      setShowRejectModal(false);

      await updateRequestStatus(requestId, "refused", rejectionReason);

      // Show success toast
      success({
        title: "Request Rejected",
        description:
          "The request has been rejected and the user will be notified.",
      });

      // Refresh the request details
      await fetchRequestDetails();

      // Clear rejection reason
      setRejectionReason("");
    } catch (err: any) {
      console.error("Error rejecting request:", err);

      // Show error toast
      toastError({
        title: "Rejection Failed",
        description: err.response?.data?.message || "Failed to reject request",
      });

      setErrorState(err.response?.data?.message || "Failed to reject request");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle blocking user
  const handleBlockUser = async () => {
    if (!requestId) return;

    try {
      setActionLoading(true);
      setShowBlockModal(false);

      await updateRequestStatus(requestId, "blocked");

      // Show success toast
      success({
        title: "Email Blocked",
        description: `The email ${request?.email} has been blocked and cannot make new requests.`,
      });

      // Refresh the request details
      await fetchRequestDetails();
    } catch (err: any) {
      console.error("Error blocking user:", err);

      // Show error toast
      toastError({
        title: "Block Failed",
        description: err.response?.data?.message || "Failed to block email",
      });

      setErrorState(err.response?.data?.message || "Failed to block email");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle approval with organization creation
  const handleApproval = async () => {
    if (!requestId) return;

    try {
      setActionLoading(true);
      setShowApproveModal(false);

      await approveRequest(requestId);

      // Show success toast
      success({
        title: "Request Approved!",
        description: "User, organization, and property created successfully.",
      });

      // Refresh the request details
      await fetchRequestDetails();
    } catch (err: any) {
      console.error("Error approving request:", err);

      // Show error toast
      toastError({
        title: "Approval Failed",
        description: err.response?.data?.message || "Failed to approve request",
      });

      setErrorState(err.response?.data?.message || "Failed to approve request");
    } finally {
      setActionLoading(false);
    }
  };

  // Get status badge styling
  const getStatusBadge = () => {
    const transformedRequest = transformRequestForTable(request!);
    const statusConfig = {
      pending: {
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        label: "Pending",
      },
      approved: {
        bg: "bg-green-100",
        text: "text-green-800",
        label: "Approved",
      },
      rejected: { bg: "bg-red-100", text: "text-red-800", label: "Rejected" },
      blocked: { bg: "bg-gray-100", text: "text-gray-800", label: "Blocked" },
    };

    const config =
      statusConfig[transformedRequest.status as keyof typeof statusConfig];
    return (
      <Badge className={cn(config.bg, config.text, "hover:bg-opacity-80")}>
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          <div className="space-y-6">
            {/* Header Skeleton */}
            <div className="flex items-center justify-between">
              <Skeleton className="h-10 w-32" />
              <div className="flex items-center gap-4">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>

            {/* Personal Information Card Skeleton */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Skeleton className="w-5 h-5" />
                  <Skeleton className="h-6 w-32" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Business Information Card Skeleton */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Skeleton className="w-5 h-5" />
                  <Skeleton className="h-6 w-32" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-28 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </div>
                <div>
                  <Skeleton className="h-4 w-16 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <div>
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </CardContent>
            </Card>

            {/* Request Information Card Skeleton */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Skeleton className="w-5 h-5" />
                  <Skeleton className="h-6 w-32" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div>
                  <Skeleton className="h-4 w-32 mb-2" />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-3 h-3 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-3 h-3 rounded-full" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-3 h-3 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (errorState || !request) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="space-y-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/organisation-requests")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Requests
          </Button>

          {errorState && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="text-red-800">{errorState}</div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate("/organisation-requests")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Requests
          </Button>

          <div className="flex items-center gap-4">
            {getStatusBadge()}
            <ExportButton
              exportDataConfig={{
                title: `Organization Request Details - ${request?.firstName} ${request?.lastName}`,
                columns: [
                  { key: "firstName", label: "First Name" },
                  { key: "lastName", label: "Last Name" },
                  { key: "email", label: "Email" },
                  { key: "phone", label: "Phone Number" },
                  { key: "secondEmail", label: "Secondary Email" },
                  { key: "secondPhone", label: "Secondary Phone" },
                  { key: "companyName", label: "Company Name" },
                  { key: "taxNumber", label: "Tax Number" },
                  { key: "businessType", label: "Business Type" },
                  { key: "stars", label: "Stars" },
                  { key: "country", label: "Country" },
                  { key: "city", label: "City" },
                  { key: "address", label: "Address" },
                  { key: "postalCode", label: "Postal Code" },
                  { key: "website", label: "Website" },
                  { key: "status", label: "Status" },
                  { key: "createdAt", label: "Created At" },
                  { key: "updatedAt", label: "Updated At" },
                ],
                data: request ? [request] : [],
                metadata: {
                  exportedBy: "Super Admin",
                },
              }}
              disabled={loading || !request}
              showPdfOnly={true}
              variant="outline"
              size="sm"
            />
          </div>
        </div>

        {/* Error Display */}
        {errorState && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="text-red-800">{errorState}</div>
            </CardContent>
          </Card>
        )}

        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold">
                  {request.firstName} {request.lastName}
                </h3>
              </div>
            </div>

            {/* Primary Contact Info Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700">
                  Email:
                </label>
                <a
                  href={`mailto:${request.email}`}
                  className="flex items-center gap-2 text-stone-600 hover:text-primary hover:underline transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Mail className="w-4 h-4 text-stone-400" />
                  <span>{request.email}</span>
                </a>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700">
                  Phone number:
                </label>
                <a
                  href={`tel:${request.phone}`}
                  className="flex items-center gap-2 text-stone-600 hover:text-primary hover:underline transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Phone className="w-4 h-4 text-stone-400" />
                  <span>{request.phone}</span>
                </a>
              </div>
            </div>

            {/* Secondary Contact Info Row */}
            {(request.secondEmail || request.secondPhone) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {request.secondEmail && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">
                      Secondary Email:
                    </label>
                    <a
                      href={`mailto:${request.secondEmail}`}
                      className="flex items-center gap-2 text-stone-600 hover:text-primary hover:underline transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Mail className="w-4 h-4 text-stone-400" />
                      <span>{request.secondEmail}</span>
                    </a>
                  </div>
                )}
                {request.secondPhone && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">
                      Secondary Phone:
                    </label>
                    <a
                      href={`tel:${request.secondPhone}`}
                      className="flex items-center gap-2 text-stone-600 hover:text-primary hover:underline transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Phone className="w-4 h-4 text-stone-400" />
                      <span>{request.secondPhone}</span>
                    </a>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Business Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              Business Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-stone-500">
                  Company Name
                </label>
                <div className="mt-1">{request.companyName}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-stone-500">
                  Tax Number
                </label>
                <div className="mt-1">{request.taxNumber}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-stone-500">
                  Business Type
                </label>
                <div className="mt-1">
                  {request.businessType || "Not specified"}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-stone-500">
                  Stars
                </label>
                <div className="mt-1">{request.stars || "Not specified"}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-stone-500">
                  Country
                </label>
                <div className="mt-1">{request.country}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-stone-500">
                  City
                </label>
                <div className="mt-1">{request.city}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-stone-500">
                  Business Logo
                </label>
                <div className="mt-1">
                  {request.logo ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(request.logo, "_blank")}
                    >
                      View Logo
                    </Button>
                  ) : (
                    <span className="text-stone-400">No logo provided</span>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-stone-500">
                Address
              </label>
              <div className="mt-1">{request.address}</div>
            </div>

            <div>
              <label className="text-sm font-medium text-stone-500">
                Postal Code
              </label>
              <div className="mt-1">{request.postalCode}</div>
            </div>

            {request.website && (
              <div>
                <label className="text-sm font-medium text-stone-500">
                  Website
                </label>
                <div className="mt-1">
                  <a
                    href={request.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {request.website}
                  </a>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Request Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Request Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-stone-400" />
                <span>
                  Created: {new Date(request.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-stone-400" />
                <span>
                  Updated: {new Date(request.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-stone-500">
                Completed Steps
              </label>
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full",
                      request.completedSteps?.personal
                        ? "bg-green-500"
                        : "bg-gray-300",
                    )}
                  />
                  <span>Personal Information</span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full",
                      request.completedSteps?.business
                        ? "bg-green-500"
                        : "bg-gray-300",
                    )}
                  />
                  <span>Business Information</span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full",
                      request.completedSteps?.additional
                        ? "bg-green-500"
                        : "bg-gray-300",
                    )}
                  />
                  <span>Additional Information</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions for In Progress Requests */}
        {request.status === "in_progress" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Review Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Button
                  variant="success"
                  onClick={() => setShowApproveModal(true)}
                  disabled={actionLoading}
                >
                  <Check className="w-4 h-4 mr-2" />
                  Approve Request
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setShowRejectModal(true)}
                  disabled={actionLoading}
                >
                  <X className="w-4 h-4 mr-2" />
                  Reject Request
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={actionLoading}
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setShowBlockModal(true)}>
                      <Shield className="w-4 h-4 mr-2" />
                      Block Email
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions for Rejected Requests - Can be Re-accepted */}
        {request.status === "refused" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Rejected Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  This request was previously rejected. You can choose to
                  approve it or block the email address.
                </p>
                <div className="flex gap-3">
                  <Button
                    variant="success"
                    onClick={() => setShowApproveModal(true)}
                    disabled={actionLoading}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve Request
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={actionLoading}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setShowBlockModal(true)}>
                        <Shield className="w-4 h-4 mr-2" />
                        Block Email
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions for Accepted Requests - Can only be blocked */}
        {request.status === "accepted" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Accepted Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  This request has been approved and the user account has been
                  created. The user cannot make new requests with this email.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions for Blocked Requests - No actions available */}
        {request.status === "blocked" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Blocked Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  This email address has been blocked and cannot make new
                  requests.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Rejection Reason Modal */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Please provide a reason for rejecting this request. The user will
              be notified via email.
            </p>
            <div className="space-y-2">
              <label htmlFor="rejection-reason" className="text-sm font-medium">
                Rejection Reason
              </label>
              <Textarea
                id="rejection-reason"
                placeholder="Enter the reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason("");
                }}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleRejection}
                disabled={actionLoading || !rejectionReason.trim()}
              >
                {actionLoading ? (
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-red-600 border-t-transparent border-r-red-600"></div>
                ) : (
                  <>
                    <X className="w-4 h-4 mr-2" />
                    Reject Request
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Block Confirmation Modal */}
      <Dialog open={showBlockModal} onOpenChange={setShowBlockModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Block Email Address</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to block this email address? This action
              will:
            </p>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-2 ml-4">
              <li>
                Block the email <strong>{request?.email}</strong> from making
                new requests
              </li>
              <li>Change this request status to "Blocked"</li>
              <li>This action cannot be undone</li>
            </ul>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowBlockModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleBlockUser}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-red-600 border-t-transparent border-r-red-600"></div>
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    Block Email
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Approval Confirmation Modal */}
      <Dialog open={showApproveModal} onOpenChange={setShowApproveModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {request?.status === "refused"
                ? "Confirm Re-approval"
                : "Confirm Approval"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {request?.status === "refused"
                ? "Are you sure you want to re-approve this previously rejected request? This will:"
                : "Are you sure you want to approve this request? This will:"}
            </p>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-2 ml-4">
              <li>Create a new user account with hosting_admin role</li>
              <li>Create a new organization with free trial subscription</li>
              <li>Create a new property linked to the organization</li>
              <li>Set organization and property status to active</li>
              <li>
                Users with approved requests cannot make new requests with the
                same email
              </li>
              <li>This action cannot be undone</li>
            </ul>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowApproveModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={() => {
                  setShowApproveModal(false);
                  handleApproval();
                }}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-green-600 border-t-transparent border-r-green-600"></div>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Confirm{" "}
                    {request?.status === "refused" ? "Re-approval" : "Approval"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
