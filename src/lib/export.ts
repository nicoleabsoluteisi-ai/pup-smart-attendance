import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import type { AttendanceWithStudent } from "./api";

export interface ExportData {
  date: string;
  studentId: string;
  name: string;
  className: string;
  timeIn: string;
  status: string;
}

export const exportToCSV = async (data: ExportData[], filename: string = "attendance_report") => {
  if (data.length === 0) {
    throw new Error("No data to export");
  }

  const headers = ["Date", "Student ID", "Name", "Class", "Time In", "Status"];
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      [
        row.date,
        row.studentId,
        `"${row.name}"`, // Quote name to handle commas
        row.className,
        row.timeIn,
        row.status,
      ].join(",")
    ),
  ].join("\n");

  // On web, use browser download
  if (Platform.OS === "web") {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return;
  }

  // On native platforms, use FileSystem and Sharing
  const fileUri = FileSystem.documentDirectory + `${filename}_${Date.now()}.csv`;

  console.log("Attempting to save CSV to:", fileUri);

  try {
    await FileSystem.writeAsStringAsync(fileUri, csvContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    console.log("CSV file saved successfully");

    if (await Sharing.isAvailableAsync()) {
      console.log("Sharing available, opening share dialog");
      await Sharing.shareAsync(fileUri, {
        mimeType: "text/csv",
        dialogTitle: `Export ${filename}`,
      });
    } else {
      console.log("Sharing not available, file saved to:", fileUri);
    }
  } catch (error) {
    console.error("Error exporting CSV:", error);
    throw error;
  }
};

export const exportAttendanceToCSV = async (data: AttendanceWithStudent[], filename: string = "attendance_report") => {
  const exportData: ExportData[] = data.map((row) => ({
    date: row.date,
    studentId: row.student?.student_id || "N/A",
    name: row.student?.name || "N/A",
    className: row.class,
    timeIn: row.time_in || "N/A",
    status: row.status,
  }));

  return exportToCSV(exportData, filename);
};
