import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { AttendanceRow, AttendanceStatus } from "../data/mock";

const ymd = (d: Date) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD (local time)
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0);

const fmtTime = (t: string | null) => {
  if (!t) return "—";
  const [h, m] = t.split(":").map(Number);
  return `${String(((h + 11) % 12) + 1).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

export function useDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    lateToday: 0,
    absentToday: 0,
  });
  const [trend, setTrend] = useState<
    { day: string; date: string; value: number }[]
  >([]);
  const [distribution, setDistribution] = useState({
    rate: 0,
    present: 0,
    late: 0,
    absent: 0,
  });
  const [rows, setRows] = useState<AttendanceRow[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const days = Array.from({ length: 5 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (4 - i));
      return d;
    });
    const today = ymd(days[4]);

    const [studentsRes, attRes] = await Promise.all([
      supabase.from("students").select("*", { count: "exact", head: true }),
      supabase
        .from("attendance")
        .select("id, date, student_id, class, time_in, status, students(name)")
        .gte("date", ymd(days[0]))
        .lte("date", today),
    ]);

    if (studentsRes.error || attRes.error) {
      setError((studentsRes.error ?? attRes.error)!.message);
      setLoading(false);
      return;
    }

    const all = (attRes.data ?? []) as any[];
    const todayRows = all.filter((r) => r.date === today);
    const count = (list: any[], s: AttendanceStatus) =>
      list.filter((r) => r.status === s).length;

    const present = count(todayRows, "Present");
    const late = count(todayRows, "Late");
    const absent = count(todayRows, "Absent");

    setStats({
      totalStudents: studentsRes.count ?? 0,
      presentToday: present,
      lateToday: late,
      absentToday: absent,
    });

    setDistribution({
      rate: pct(present + late, todayRows.length),
      present: pct(present, todayRows.length),
      late: pct(late, todayRows.length),
      absent: pct(absent, todayRows.length),
    });

    setTrend(
      days.map((d) => {
        const list = all.filter((r) => r.date === ymd(d));
        return {
          day: d.toLocaleDateString("en-US", { weekday: "short" }),
          date: d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          value: pct(count(list, "Present") + count(list, "Late"), list.length),
        };
      }),
    );

    setRows(
      todayRows.map((r) => ({
        id: r.id,
        date: new Date(r.date + "T00:00:00").toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        studentId: r.student_id,
        name: r.students?.name ?? "Unknown",
        className: r.class,
        timeIn: fmtTime(r.time_in),
        status: r.status,
      })),
    );

    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { stats, trend, distribution, rows, loading, error, reload: load };
}
