import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { exportData, ExportData, formatters } from "@/utils/exportUtils";
import { useToast } from "@/hooks/use-toast";

interface ExportButtonProps {
  exportDataConfig: ExportData;
  disabled?: boolean;
  size?: "default" | "sm" | "lg" | "icon";
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "success"
    | "info"
    | "warning";
  className?: string;
  showExcelOnly?: boolean;
  showPdfOnly?: boolean;
}

export function ExportButton({
  exportDataConfig,
  disabled = false,
  size = "sm",
  variant = "outline",
  className = "",
  showExcelOnly = false,
  showPdfOnly = false,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState<"excel" | "pdf" | null>(null);
  const { toast } = useToast();

  const handleExport = async (type: "excel" | "pdf") => {
    try {
      setIsExporting(type);

      // Add current timestamp to metadata
      const exportConfig: ExportData = {
        ...exportDataConfig,
        metadata: {
          ...exportDataConfig.metadata,
          exportedAt: new Date().toLocaleString(),
        },
      };

      // Export data
      exportData[type](exportConfig);

      // Show success toast
      toast({
        title: "Export Successful",
        description: `Data has been exported to ${type.toUpperCase()} successfully.`,
      });
    } catch (error) {
      console.error(`Error exporting to ${type}:`, error);
      toast({
        title: "Export Failed",
        description: `Failed to export data to ${type.toUpperCase()}. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setIsExporting(null);
    }
  };

  const getExportIcon = (type: "excel" | "pdf") => {
    if (isExporting === type) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }
    return type === "excel" ? (
      <FileSpreadsheet className="w-4 h-4" />
    ) : (
      <FileText className="w-4 h-4" />
    );
  };

  if (showExcelOnly) {
    return (
      <Button
        variant={variant}
        size={size}
        onClick={() => handleExport("excel")}
        disabled={disabled || isExporting !== null}
        className={className}
      >
        {getExportIcon("excel")}
        <span className="ml-2">Export Excel</span>
      </Button>
    );
  }

  if (showPdfOnly) {
    return (
      <Button
        variant={variant}
        size={size}
        onClick={() => handleExport("pdf")}
        disabled={disabled || isExporting !== null}
        className={className}
      >
        {getExportIcon("pdf")}
        <span className="ml-2">Export PDF</span>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          disabled={disabled || isExporting !== null}
          className={className}
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span className="ml-2">Export</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => handleExport("excel")}
          disabled={isExporting !== null}
        >
          {getExportIcon("excel")}
          <span className="ml-2">Export as Excel</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExport("pdf")}
          disabled={isExporting !== null}
        >
          {getExportIcon("pdf")}
          <span className="ml-2">Export as PDF</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Predefined export configurations for common use cases
export const exportConfigs = {
  users: {
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "role", label: "Role", formatter: formatters.role },
      { key: "status", label: "Status", formatter: formatters.status },
      {
        key: "phoneNumber",
        label: "Phone Number",
        formatter: formatters.phoneNumber,
      },
      { key: "address", label: "Address", formatter: formatters.address },
      { key: "lastLogin", label: "Last Login", formatter: formatters.dateTime },
      { key: "createdAt", label: "Created At", formatter: formatters.dateTime },
    ] as const,
  },
  organisationRequests: {
    columns: [
      { key: "name", label: "Requester Name" },
      { key: "email", label: "Email" },
      { key: "organisation", label: "Organization" },
      { key: "country", label: "Country" },
      { key: "status", label: "Status", formatter: formatters.status },
      {
        key: "requestedAt",
        label: "Requested At",
        formatter: formatters.dateTime,
      },
    ] as const,
  },
  userDetails: {
    columns: [
      { key: "firstName", label: "First Name" },
      { key: "lastName", label: "Last Name" },
      { key: "email", label: "Email" },
      {
        key: "phoneNumber",
        label: "Phone Number",
        formatter: formatters.phoneNumber,
      },
      { key: "address", label: "Address", formatter: formatters.address },
      { key: "role", label: "Role", formatter: formatters.role },
      { key: "status", label: "Status", formatter: formatters.status },
      {
        key: "dateOfBirth",
        label: "Date of Birth",
        formatter: formatters.date,
      },
      { key: "createdAt", label: "Created At", formatter: formatters.dateTime },
      { key: "lastLogin", label: "Last Login", formatter: formatters.dateTime },
    ] as const,
  },
  organisationRequestDetails: {
    columns: [
      { key: "firstName", label: "First Name" },
      { key: "lastName", label: "Last Name" },
      { key: "email", label: "Email" },
      {
        key: "phone",
        label: "Phone Number",
        formatter: formatters.phoneNumber,
      },
      { key: "secondEmail", label: "Secondary Email" },
      {
        key: "secondPhone",
        label: "Secondary Phone",
        formatter: formatters.phoneNumber,
      },
      { key: "companyName", label: "Company Name" },
      { key: "taxNumber", label: "Tax Number" },
      { key: "businessType", label: "Business Type" },
      { key: "stars", label: "Stars" },
      { key: "country", label: "Country" },
      { key: "city", label: "City" },
      { key: "address", label: "Address", formatter: formatters.address },
      { key: "postalCode", label: "Postal Code" },
      { key: "website", label: "Website" },
      { key: "status", label: "Status", formatter: formatters.status },
      { key: "createdAt", label: "Created At", formatter: formatters.dateTime },
      { key: "updatedAt", label: "Updated At", formatter: formatters.dateTime },
    ] as const,
  },
} as const;

export default ExportButton;
