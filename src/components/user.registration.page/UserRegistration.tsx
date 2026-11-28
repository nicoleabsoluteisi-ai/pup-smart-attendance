import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import type { Student } from "../../data/mock";
import StudentForm, { type FormState } from "./StudentForm";

const MAROON = "#800000";
const PAGE_SIZE = 6;
const ALL = "All Classes";

export default function UserRegistration() {
  const [list, setList] = useState<Student[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState(ALL);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Load students from Supabase
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("students")
        .select("student_id, name, class_name")
        .order("created_at", { ascending: false });
      if (error) {
        console.warn("Load students failed:", error.message);
        return;
      }
      setList(
        (data ?? []).map((r) => ({
          id: r.student_id,
          name: r.name,
          className: r.class_name ?? "—",
        })),
      );
    })();
  }, []);

  // Save a new student to Supabase. Returns an error message or null.
  const handleSubmit = async (f: FormState): Promise<string | null> => {
    const [mm, dd, yyyy] = f.birthdate.split("/");
    const middle = f.middleName.trim() || null;
    const name = `${f.lastName.trim()}, ${f.firstName.trim()}${
      middle ? " " + middle : ""
    }`;

    const { error } = await supabase.from("students").insert({
      student_id: f.studentId.trim(),
      name,
      program: f.program,
      year_section: f.yearSection,
      class_name: f.className,
      enrollment_status: f.status,
      first_name: f.firstName.trim(),
      middle_name: middle,
      last_name: f.lastName.trim(),
      gender: f.gender,
      birthdate: `${yyyy}-${mm}-${dd}`,
    });

    if (error) {
      return error.code === "23505"
        ? "Student ID already registered"
        : error.message;
    }

    setList((prev) => [
      { id: f.studentId.trim(), name, className: f.className },
      ...prev,
    ]);
    setQuery("");
    setClassFilter(ALL);
    setPage(1);
    return null;
  };

  const classOptions = useMemo(
    () => [ALL, ...Array.from(new Set(list.map((s) => s.className))).sort()],
    [list],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter(
      (s) =>
        (classFilter === ALL || s.className === classFilter) &&
        (q === "" ||
          s.name.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q)),
    );
  }, [query, classFilter, list]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <View style={styles.container}>
      {/* Page title */}
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.title}>User Registration</Text>
          <Text style={styles.subtitle}>
            Register and manage student profiles.
          </Text>
        </View>
        <Pressable style={styles.userPill}>
          <MaterialCommunityIcons
            name="account-circle"
            size={30}
            color={MAROON}
          />
          <Text style={styles.userName}>Amari</Text>
          <MaterialCommunityIcons name="chevron-down" size={18} color="#000" />
        </Pressable>
      </View>

      {/* Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderText}>Registered Students</Text>
        </View>

        <View style={styles.cardBody}>
          {/* Toolbar */}
          <View style={[styles.toolbar, { zIndex: 10 }]}>
            <View style={styles.searchBox}>
              <MaterialCommunityIcons
                name="magnify"
                size={20}
                color="#9CA3AF"
              />
              <TextInput
                value={query}
                onChangeText={(t) => {
                  setQuery(t);
                  setPage(1);
                }}
                placeholder="Search by name or student ID..."
                placeholderTextColor="#9CA3AF"
                style={styles.searchInput}
              />
            </View>

            <View style={styles.dropdownWrap}>
              <Pressable
                style={styles.dropdown}
                onPress={() => setMenuOpen((o) => !o)}
              >
                <Text style={styles.dropdownText}>{classFilter}</Text>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={16}
                  color="#000"
                />
              </Pressable>
              {menuOpen && (
                <View style={styles.menu}>
                  {classOptions.map((opt) => (
                    <Pressable
                      key={opt}
                      style={[
                        styles.menuItem,
                        opt === classFilter && { backgroundColor: "#FFE9E9" },
                      ]}
                      onPress={() => {
                        setClassFilter(opt);
                        setMenuOpen(false);
                        setPage(1);
                      }}
                    >
                      <Text style={styles.dropdownText}>{opt}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <Pressable style={styles.addBtn} onPress={() => setShowForm(true)}>
              <MaterialCommunityIcons name="plus" size={18} color="#fff" />
              <Text style={styles.addBtnText}>Add Student</Text>
            </Pressable>
          </View>

          {/* Table */}
          <View style={styles.table}>
            <View style={[styles.tr, styles.thRow]}>
              {["Student ID", "Name", "Class"].map((h, i) => (
                <Text key={h} style={[styles.th, i < 2 && styles.cellBorder]}>
                  {h}
                </Text>
              ))}
            </View>

            {rows.map((s, idx) => (
              <View
                key={s.id}
                style={[styles.tr, idx < rows.length - 1 && styles.rowBorder]}
              >
                <Text style={[styles.td, styles.cellBorder]}>{s.id}</Text>
                <Text style={[styles.td, styles.cellBorder]}>{s.name}</Text>
                <Text style={styles.td}>{s.className}</Text>
              </View>
            ))}

            {rows.length === 0 && (
              <Text style={styles.empty}>No students found.</Text>
            )}
          </View>

          {/* Pagination */}
          <View style={styles.pagination}>
            <PageBtn
              disabled={currentPage === 1}
              onPress={() => setPage(currentPage - 1)}
            >
              <MaterialCommunityIcons
                name="chevron-left"
                size={18}
                color="#374151"
              />
            </PageBtn>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <PageBtn
                key={n}
                active={n === currentPage}
                onPress={() => setPage(n)}
              >
                <Text
                  style={{
                    fontWeight: "700",
                    color: n === currentPage ? "#fff" : "#374151",
                  }}
                >
                  {n}
                </Text>
              </PageBtn>
            ))}

            <PageBtn
              disabled={currentPage === totalPages}
              onPress={() => setPage(currentPage + 1)}
            >
              <MaterialCommunityIcons
                name="chevron-right"
                size={18}
                color="#374151"
              />
            </PageBtn>
          </View>
        </View>
      </View>

      {/* Student Information modal */}
      <StudentForm
        visible={showForm}
        onClose={() => setShowForm(false)}
        existingIds={list.map((s) => s.id)}
        onSubmit={handleSubmit}
      />
    </View>
  );
}

function PageBtn({
  children,
  active,
  disabled,
  onPress,
}: {
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.pageBtn,
        active && { backgroundColor: MAROON, borderColor: MAROON },
        disabled && { opacity: 0.4 },
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF0F0", padding: 24 },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: { fontSize: 32, fontWeight: "800", color: MAROON },
  subtitle: { fontSize: 12, color: MAROON },
  userPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: MAROON,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  userName: { fontSize: 14 },

  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "visible",
    borderWidth: 1,
    borderColor: "#E5C9C9",
  },
  cardHeader: {
    backgroundColor: MAROON,
    paddingVertical: 14,
    alignItems: "center",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  cardHeaderText: { color: "#fff", fontSize: 24, fontWeight: "800" },
  cardBody: { padding: 18 },

  toolbar: { flexDirection: "row", gap: 10, marginBottom: 18 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 14, outlineStyle: "none" } as any,

  dropdownWrap: { position: "relative", zIndex: 20 },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    height: 44,
    minWidth: 120,
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  dropdownText: { fontSize: 13 },
  menu: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    overflow: "hidden",
    zIndex: 30,
    elevation: 6,
  },
  menuItem: { paddingVertical: 10, paddingHorizontal: 12 },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: MAROON,
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 44,
  },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },

  table: { borderWidth: 1, borderColor: "#F3D6D6", borderRadius: 4 },
  tr: { flexDirection: "row" },
  thRow: { backgroundColor: "#FFE9E9" },
  th: {
    flex: 1,
    textAlign: "center",
    paddingVertical: 18,
    fontWeight: "700",
    color: MAROON,
    fontSize: 15,
  },
  td: { flex: 1, textAlign: "center", paddingVertical: 18, fontSize: 15 },
  cellBorder: { borderRightWidth: 1, borderRightColor: "#F3D6D6" },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: "#F3D6D6" },
  empty: { textAlign: "center", padding: 24, color: "#6B7280" },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
  },
  pageBtn: {
    width: 34,
    height: 34,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
});
