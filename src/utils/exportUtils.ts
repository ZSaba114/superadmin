import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import { format } from "date-fns";

// Base interfaces for export data
export interface ExportColumn {
  key: string;
  label: string;
  formatter?: (value: any) => string;
}

export interface ExportData {
  title: string;
  filename?: string;
  columns: ExportColumn[];
  data: any[];
  metadata?: {
    exportedAt?: string;
    exportedBy?: string;
    totalRecords?: number;
    filters?: Record<string, any>;
  };
}

// Excel Export Utility
export class ExcelExporter {
  static export(data: ExportData): void {
    try {
      // Prepare worksheet data
      const worksheetData: any[][] = [];

      // Add title row
      worksheetData.push([data.title]);
      worksheetData.push([]); // Empty row

      // Add metadata if provided
      if (data.metadata) {
        if (data.metadata.exportedAt) {
          worksheetData.push(["Exported At:", data.metadata.exportedAt]);
        }
        if (data.metadata.exportedBy) {
          worksheetData.push(["Exported By:", data.metadata.exportedBy]);
        }
        if (data.metadata.totalRecords !== undefined) {
          worksheetData.push([
            "Total Records:",
            data.metadata.totalRecords.toString(),
          ]);
        }
        worksheetData.push([]); // Empty row
      }

      // Add headers
      const headers = data.columns.map((col) => col.label);
      worksheetData.push(headers);

      // Add data rows
      data.data.forEach((row) => {
        const rowData = data.columns.map((col) => {
          const value = ExcelExporter.getNestedValue(row, col.key);
          return col.formatter
            ? col.formatter(value)
            : ExcelExporter.formatValue(value);
        });
        worksheetData.push(rowData);
      });

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

      // Set column widths
      const columnWidths = data.columns.map(() => ({ wch: 15 }));
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

      // Generate filename
      const filename =
        data.filename ||
        `${data.title.replace(/\s+/g, "_")}_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      throw new Error("Failed to export data to Excel");
    }
  }

  private static getNestedValue(obj: any, path: string): any {
    return path.split(".").reduce((current, key) => current?.[key], obj);
  }

  private static formatValue(value: any): string {
    if (value === null || value === undefined) return "";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (value instanceof Date) return format(value, "PPP");
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  }
}

// PDF Export Utility
export class PDFExporter {
  static export(data: ExportData): void {
    try {
      // Create new PDF document
      const doc = new jsPDF();

      // Set font
      doc.setFont("helvetica");

      // Add title
      doc.setFontSize(18);
      doc.text(data.title, 14, 20);

      let yPosition = 35;

      // Add metadata if provided
      if (data.metadata) {
        doc.setFontSize(10);
        if (data.metadata.exportedAt) {
          doc.text(`Exported At: ${data.metadata.exportedAt}`, 14, yPosition);
          yPosition += 7;
        }
        if (data.metadata.exportedBy) {
          doc.text(`Exported By: ${data.metadata.exportedBy}`, 14, yPosition);
          yPosition += 7;
        }
        if (data.metadata.totalRecords !== undefined) {
          doc.text(
            `Total Records: ${data.metadata.totalRecords}`,
            14,
            yPosition,
          );
          yPosition += 7;
        }
        yPosition += 10;
      }

      // Process each record
      data.data.forEach((record, recordIndex) => {
        // Add record header if multiple records
        if (data.data.length > 1) {
          doc.setFont("helvetica", "bold");
          doc.text(`Record ${recordIndex + 1}`, 14, yPosition);
          yPosition += 10;
        }

        // Add data as title-value pairs (vertical layout)
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");

        data.columns.forEach((column, index) => {
          const value = PDFExporter.getNestedValue(record, column.key);
          const formattedValue = column.formatter
            ? column.formatter(value)
            : PDFExporter.formatValue(value);

          // Calculate positions for 2-column layout
          const isLeftColumn = index % 2 === 0;
          const xPosition = isLeftColumn ? 14 : 110;

          // Add new row for every two columns
          if (isLeftColumn && index > 0) {
            yPosition += 10;
          }

          // Add title/label (bold)
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.text(column.label, xPosition, yPosition);

          // Add value (normal) - wrap to next line if too long
          doc.setFont("helvetica", "normal");
          doc.setFontSize(11);
          const maxWidth = 80;
          const lines = doc.splitTextToSize(formattedValue || "N/A", maxWidth);
          lines.forEach((line: string, lineIndex: number) => {
            const lineY = yPosition + 5 + lineIndex * 4;
            doc.text(line, xPosition, lineY);
          });

          // Adjust y position for multiline text
          const lineHeight = Math.max(10, 5 + lines.length * 4 + 2);
          if (!isLeftColumn) {
            yPosition += lineHeight;
          }
        });

        // Add spacing between records
        if (recordIndex < data.data.length - 1) {
          yPosition += 15;

          // Add page break if needed
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
        }
      });

      // Generate filename
      const filename =
        data.filename ||
        `${data.title.replace(/\s+/g, "_")}_${format(
          new Date(),
          "yyyy-MM-dd_HH-mm-ss",
        )}.pdf`;

      // Save file
      doc.save(filename);
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      throw new Error("Failed to export data to PDF");
    }
  }

  private static getNestedValue(obj: any, path: string): any {
    return path.split(".").reduce((current, key) => current?.[key], obj);
  }

  private static formatValue(value: any): string {
    if (value === null || value === undefined) return "";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (value instanceof Date) return format(value, "PPP");
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  }
}

// Generic export function
export const exportData = {
  excel: ExcelExporter.export,
  pdf: PDFExporter.export,
};

// Utility functions for common formatters
export const formatters = {
  date: (value: any) => (value ? format(new Date(value), "PPP") : ""),
  dateTime: (value: any) => (value ? format(new Date(value), "PPP p") : ""),
  currency: (value: any) => (value ? `$${Number(value).toFixed(2)}` : ""),
  percentage: (value: any) => (value ? `${Number(value).toFixed(1)}%` : ""),
  boolean: (value: any) => (value ? "Yes" : "No"),
  status: (value: any) => {
    const statusMap: Record<string, string> = {
      active: "Active",
      pending: "Pending",
      pending_approval: "Pending Approval",
      pending_verification: "Pending Verification",
      pending_invitation: "Pending Invitation",
      email_verified: "Email Verified",
      rejected: "Rejected",
      suspended: "Suspended",
      archived: "Archived",
      approved: "Approved",
      accepted: "Accepted",
      refused: "Refused",
      blocked: "Blocked",
      in_progress: "In Progress",
    };
    return statusMap[value] || value;
  },
  role: (value: any) => {
    const roleMap: Record<string, string> = {
      super_admin: "Super Admin",
      hosting_admin: "Hosting Admin",
      service_provider: "Service Provider",
      hostel_staff: "Hostel Staff",
      guest: "Guest",
    };
    return roleMap[value] || value;
  },
  phoneNumber: (value: any) => value || "Not provided",
  address: (value: any) => value || "Not provided",
};
