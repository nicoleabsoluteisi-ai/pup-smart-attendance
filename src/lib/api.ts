import { supabase } from "./supabase";

// Types based on database schema
export interface Student {
  id: string;
  student_id: string;
  name: string;
  rfid_uid?: string;
  program?: string;
  year_section?: string;
  class_name?: string;
  enrollment_status?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  gender?: string;
  birthdate?: string;
  created_at?: string;
}

export interface Attendance {
  id: string;
  student_id?: string;
  class: string;
  date: string;
  time_in?: string;
  status: string;
}

export interface AttendanceWithStudent extends Attendance {
  student?: Student;
}

// Students API
export const fetchStudents = async () => {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Student[];
};

export const fetchStudentById = async (id: string) => {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as Student;
};

export const fetchStudentByRFID = async (rfid: string) => {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("rfid_uid", rfid)
    .single();

  if (error) throw error;
  return data as Student;
};

export const createStudent = async (student: Partial<Student>) => {
  const { data, error } = await supabase
    .from("students")
    .insert(student)
    .select()
    .single();

  if (error) throw error;
  return data as Student;
};

export const updateStudent = async (id: string, student: Partial<Student>) => {
  const { data, error } = await supabase
    .from("students")
    .update(student)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as Student;
};

export const deleteStudent = async (id: string) => {
  const { error } = await supabase.from("students").delete().eq("id", id);

  if (error) throw error;
};

// Attendance API
export const fetchAttendance = async (filters?: {
  class?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}) => {
  let query = supabase
    .from("attendance")
    .select("*, students(*)")
    .order("date", { ascending: false });

  if (filters?.class) {
    query = query.eq("class", filters.class);
  }
  if (filters?.status) {
    query = query.eq("status", filters.status);
  }
  if (filters?.startDate) {
    query = query.gte("date", filters.startDate);
  }
  if (filters?.endDate) {
    query = query.lte("date", filters.endDate);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data as AttendanceWithStudent[];
};

export const fetchAttendanceByDate = async (date: string) => {
  const { data, error } = await supabase
    .from("attendance")
    .select("*, students(*)")
    .eq("date", date)
    .order("time_in", { ascending: true });

  if (error) throw error;
  return data as AttendanceWithStudent[];
};

export const fetchAttendanceByClass = async (class_name: string) => {
  const { data, error } = await supabase
    .from("attendance")
    .select("*, students(*)")
    .eq("class", class_name)
    .order("date", { ascending: false });

  if (error) throw error;
  return data as AttendanceWithStudent[];
};

export const createAttendance = async (attendance: Partial<Attendance>) => {
  const { data, error } = await supabase
    .from("attendance")
    .insert(attendance)
    .select()
    .single();

  if (error) throw error;
  return data as Attendance;
};

export const updateAttendance = async (id: string, attendance: Partial<Attendance>) => {
  const { data, error } = await supabase
    .from("attendance")
    .update(attendance)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as Attendance;
};

export const deleteAttendance = async (id: string) => {
  const { error } = await supabase.from("attendance").delete().eq("id", id);

  if (error) throw error;
};

// Classes/Subjects API (derived from students table)
export const fetchClasses = async () => {
  const { data, error } = await supabase
    .from("students")
    .select("class_name")
    .not("class_name", "is", null);

  if (error) throw error;
  
  // Get unique class names
  const uniqueClasses = [...new Set(data.map((s) => s.class_name).filter(Boolean))];
  return uniqueClasses as string[];
};

// Attendance Statistics
export const fetchAttendanceStats = async (class_name?: string) => {
  let query = supabase.from("attendance").select("status");

  if (class_name) {
    query = query.eq("class", class_name);
  }

  const { data, error } = await query;

  if (error) throw error;

  const stats = {
    present: data?.filter((a) => a.status === "Present").length || 0,
    late: data?.filter((a) => a.status === "Late").length || 0,
    absent: data?.filter((a) => a.status === "Absent").length || 0,
    total: data?.length || 0,
  };

  return stats;
};
