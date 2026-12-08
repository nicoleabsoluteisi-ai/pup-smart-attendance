export type AttendanceStatus = "Present" | "Late" | "Absent";

export interface AttendanceRow {
  id: string;
  date: string;
  studentId: string;
  name: string;
  className: string;
  timeIn: string;
  status: AttendanceStatus;
}

export interface Student {
  id: string;
  name: string;
  className: string;
}

export const stats = {
  totalStudents: 320,
  presentToday: 298,
  lateToday: 19,
  absentToday: 10,
};

export const trend = [
  { day: "Mon", date: "Oct 20", value: 94.2 },
  { day: "Tues", date: "Oct 21", value: 95.1 },
  { day: "Wed", date: "Oct 22", value: 93.8 },
  { day: "Thu", date: "Oct 23", value: 96.0 },
  { day: "Fri", date: "Oct 24", value: 94.5 },
];

export const distribution = {
  rate: 93.1,
  present: 93.1,
  late: 3.8,
  absent: 3.1,
};

export const todaysAttendance: AttendanceRow[] = [
  {
    id: "1",
    date: "Oct. 25, 2026",
    studentId: "2023-1045",
    name: "Dela Cruz, Maria Ana",
    className: "CMPE 454",
    timeIn: "10:24 AM",
    status: "Late",
  },
  {
    id: "2",
    date: "Oct. 25, 2026",
    studentId: "2023-1102",
    name: "Santos, Juan Miguel",
    className: "CMPE 454",
    timeIn: "10:01 AM",
    status: "Present",
  },
  {
    id: "3",
    date: "Oct. 25, 2026",
    studentId: "2023-1178",
    name: "Reyes, Angelica Rose",
    className: "CMPE 454",
    timeIn: "09:58 AM",
    status: "Present",
  },
  {
    id: "4",
    date: "Oct. 25, 2026",
    studentId: "2023-1210",
    name: "Garcia, Paolo Luis",
    className: "CMPE 454",
    timeIn: "—",
    status: "Absent",
  },
  {
    id: "5",
    date: "Oct. 25, 2026",
    studentId: "2023-1254",
    name: "Bautista, Kristine Joy",
    className: "CMPE 454",
    timeIn: "10:03 AM",
    status: "Present",
  },
];

export const students: Student[] = [
  { id: "2023-1045", name: "Dela Cruz, Maria Ana", className: "CMPE 454" },
  { id: "2023-1102", name: "Santos, Juan Miguel", className: "CMPE 454" },
  { id: "2023-0876", name: "Reyes, Angelica", className: "CMPE 402" },
  { id: "2023-1098", name: "Garcia, Paolo Miguel", className: "CMPE 404" },
  { id: "2023-1120", name: "Lim, Patricia Ann", className: "CMPE 404" },
  { id: "2023-8876", name: "Delos Reyes, Prititit", className: "CMPE 401" },
  { id: "2023-1201", name: "Aquino, Carlo", className: "CMPE 401" },
  { id: "2023-1202", name: "Bautista, Jenny", className: "CMPE 402" },
  { id: "2023-1203", name: "Castillo, Mark", className: "CMPE 404" },
  { id: "2023-1204", name: "Domingo, Riza", className: "CMPE 454" },
  { id: "2023-1205", name: "Enriquez, Paul", className: "CMPE 401" },
  { id: "2023-1206", name: "Flores, Hannah", className: "CMPE 402" },
  { id: "2023-1207", name: "Gonzales, Luis", className: "CMPE 404" },
  { id: "2023-1208", name: "Hernandez, Bea", className: "CMPE 454" },
  { id: "2023-1209", name: "Ignacio, Ramon", className: "CMPE 401" },
  { id: "2023-1210", name: "Jimenez, Kyla", className: "CMPE 402" },
];

export const navItems = [
  { key: "dashboard", label: "Dashboard", icon: "home" },
  { key: "registration", label: "User Registration", icon: "account-group" },
  { key: "records", label: "Attendance Record", icon: "folder-remove" },
  { key: "history", label: "History", icon: "history" },
  { key: "reports", label: "Reports", icon: "file-document" },
  { key: "settings", label: "Settings", icon: "cog" },
] as const;

export const reportsData: AttendanceRow[] = [
  {
    id: "1",
    date: "Sept. 16, 2026",
    studentId: "2023-1045",
    name: "Dela Cruz, Maria Ana",
    className: "CMPE 454",
    timeIn: "10:24 AM",
    status: "Late",
  },
  {
    id: "2",
    date: "Sept. 16, 2026",
    studentId: "2023-1102",
    name: "Santos, Juan Miguel",
    className: "CMPE 454",
    timeIn: "10:01 AM",
    status: "Present",
  },
  {
    id: "3",
    date: "Sept. 16, 2026",
    studentId: "2023-1178",
    name: "Reyes, Angelica Rose",
    className: "CMPE 402",
    timeIn: "09:58 AM",
    status: "Present",
  },
  {
    id: "4",
    date: "Sept. 16, 2026",
    studentId: "2023-1210",
    name: "Garcia, Paolo Luis",
    className: "CMPE 404",
    timeIn: "--",
    status: "Absent",
  },
  {
    id: "5",
    date: "Sept. 16, 2026",
    studentId: "2023-1254",
    name: "Bautista, Kristine Joy",
    className: "CMPE 401",
    timeIn: "10:03 AM",
    status: "Present",
  },
  {
    id: "6",
    date: "Sept. 17, 2026",
    studentId: "2023-1045",
    name: "Dela Cruz, Maria Ana",
    className: "CMPE 454",
    timeIn: "10:15 AM",
    status: "Late",
  },
  {
    id: "7",
    date: "Sept. 17, 2026",
    studentId: "2023-1102",
    name: "Santos, Juan Miguel",
    className: "CMPE 454",
    timeIn: "09:55 AM",
    status: "Present",
  },
  {
    id: "8",
    date: "Sept. 17, 2026",
    studentId: "2023-1178",
    name: "Reyes, Angelica Rose",
    className: "CMPE 402",
    timeIn: "09:52 AM",
    status: "Present",
  },
  {
    id: "9",
    date: "Sept. 17, 2026",
    studentId: "2023-1210",
    name: "Garcia, Paolo Luis",
    className: "CMPE 404",
    timeIn: "10:05 AM",
    status: "Late",
  },
  {
    id: "10",
    date: "Sept. 17, 2026",
    studentId: "2023-1254",
    name: "Bautista, Kristine Joy",
    className: "CMPE 401",
    timeIn: "09:50 AM",
    status: "Present",
  },
];

export const classOptions = ["All Classes", "CMPE 401", "CMPE 402", "CMPE 404", "CMPE 454"];

export const statusOptions = ["All Status", "Present", "Late", "Absent"];

export interface Subject {
  id: string;
  code: string;
  section: string;
  name: string;
  schedule: string;
  room: string;
  students: number;
  attendanceRate: number;
}

export const subjects: Subject[] = [
  {
    id: "1",
    code: "CMPE 401",
    section: "BSCPE 4-1",
    name: "Database Management Systems",
    schedule: "Fri · 2:30PM - 8:30PM",
    room: "Room 401",
    students: 38,
    attendanceRate: 92.1,
  },
  {
    id: "2",
    code: "CMPE 402",
    section: "BSCPE 4-1",
    name: "Software Engineering",
    schedule: "Mon · 8:00AM - 2:00PM",
    room: "Room 302",
    students: 38,
    attendanceRate: 88.5,
  },
  {
    id: "3",
    code: "CMPE 404",
    section: "BSCPE 4-1",
    name: "Computer Networks",
    schedule: "Wed · 1:00PM - 7:00PM",
    room: "Room 404",
    students: 38,
    attendanceRate: 95.2,
  },
  {
    id: "4",
    code: "CMPE 454",
    section: "BSCPE 4-1",
    name: "Machine Learning",
    schedule: "Tue · 9:00AM - 3:00PM",
    room: "Room 454",
    students: 38,
    attendanceRate: 90.8,
  },
  {
    id: "5",
    code: "CMPE 405",
    section: "BSCPE 4-1",
    name: "Operating Systems",
    schedule: "Thu · 10:00AM - 4:00PM",
    room: "Room 405",
    students: 38,
    attendanceRate: 87.3,
  },
  {
    id: "6",
    code: "CMPE 406",
    section: "BSCPE 4-1",
    name: "Web Development",
    schedule: "Fri · 8:00AM - 2:00PM",
    room: "Room 406",
    students: 38,
    attendanceRate: 93.7,
  },
];

export const semesterOptions = ["1st Semester - AY 2025-2026", "2nd Semester - AY 2025-2026"];
