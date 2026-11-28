import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const MAROON = "#800000";

const PROGRAMS = [
  "BS Computer Engineering",
  "BS Electronics Engineering",
  "BS Electrical Engineering",
  "BS Information Technology",
];
const YEAR_SECTIONS = ["1-1", "2-1", "3-1", "4-1", "4-2"];
const CLASSES = ["CMPE 401", "CMPE 402", "CMPE 404", "CMPE 454"];
const STATUSES = ["Regular", "Irregular", "Transferee", "Returnee"];
const GENDERS = ["Male", "Female"];

export type FormState = {
  studentId: string;
  program: string;
  yearSection: string;
  className: string;
  status: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string;
  birthdate: string;
};

const EMPTY: FormState = {
  studentId: "",
  program: "",
  yearSection: "",
  className: "",
  status: "",
  firstName: "",
  middleName: "",
  lastName: "",
  gender: "",
  birthdate: "",
};

type Errors = Partial<Record<keyof FormState, string>>;

function isValidDate(s: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (!m) return false;
  const [mm, dd, yyyy] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(yyyy, mm - 1, dd);
  return (
    d.getFullYear() === yyyy &&
    d.getMonth() === mm - 1 &&
    d.getDate() === dd &&
    d <= new Date()
  );
}

function maskDate(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  if (digits.length > 4)
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

export default function StudentForm({
  visible,
  onClose,
  onSubmit,
  existingIds = [],
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: FormState) => Promise<string | null>;
  existingIds?: string[];
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 700;

  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [openKey, setOpenKey] = useState<keyof FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const set = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const clear = () => {
    setForm(EMPTY);
    setErrors({});
    setOpenKey(null);
    setSubmitError("");
  };

  const close = () => {
    clear();
    onClose();
  };

  const submit = async () => {
    const e: Errors = {};
    const req = "Required";
    if (!form.studentId.trim()) e.studentId = req;
    else if (existingIds.includes(form.studentId.trim()))
      e.studentId = "Student ID already registered";
    if (!form.program) e.program = req;
    if (!form.yearSection) e.yearSection = req;
    if (!form.className) e.className = req;
    if (!form.status) e.status = req;
    if (!form.firstName.trim()) e.firstName = req;
    if (!form.lastName.trim()) e.lastName = req;
    if (!form.gender) e.gender = req;
    if (!form.birthdate) e.birthdate = req;
    else if (!isValidDate(form.birthdate)) e.birthdate = "Use mm / dd / yyyy";

    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setSaving(true);
    setSubmitError("");
    const err = await onSubmit(form);
    setSaving(false);
    if (err) setSubmitError(err);
    else close();
  };

  const row = [styles.row, wide ? styles.rowWide : styles.rowNarrow];
  const col = wide ? { flex: 1 } : undefined;

  const select = (
    key: keyof FormState,
    label: string,
    placeholder: string,
    options: string[],
    required = true,
  ) => (
    <Field label={label} required={required} error={errors[key]} style={col}>
      <Select
        value={form[key]}
        placeholder={placeholder}
        options={options}
        open={openKey === key}
        hasError={!!errors[key]}
        onToggle={() => setOpenKey(openKey === key ? null : key)}
        onChange={(v) => {
          set(key, v);
          setOpenKey(null);
        }}
      />
    </Field>
  );

  const input = (
    key: keyof FormState,
    label: string,
    placeholder: string,
    required = true,
  ) => (
    <Field label={label} required={required} error={errors[key]} style={col}>
      <TextInput
        value={form[key]}
        onChangeText={(t) => set(key, t)}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        style={[styles.input, !!errors[key] && styles.inputError]}
      />
    </Field>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Student Information</Text>
            <Pressable onPress={close} style={styles.closeBtn} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={22} color="#fff" />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
          >
            {/* Student Identification */}
            <SectionBar
              icon="card-account-details"
              title="Student Identification"
            />

            <View style={[row, { zIndex: 30 }]}>
              {input("studentId", "Student ID", "e.g. 2023-00123-PQ-1")}
              {select("program", "Program", "Select program", PROGRAMS)}
              {select(
                "yearSection",
                "Year and Section",
                "Select year and section",
                YEAR_SECTIONS,
              )}
            </View>

            <View style={[row, { zIndex: 20 }]}>
              <View style={wide ? { flex: 2 } : undefined}>
                {select("className", "Class", "Select class", CLASSES)}
              </View>
              {select(
                "status",
                "Enrollment Status",
                "Select enrollment status",
                STATUSES,
              )}
            </View>

            {/* Personal Information */}
            <SectionBar
              title="Personal Information"
              style={{ marginTop: 12 }}
            />

            <View style={[row, { zIndex: 10 }]}>
              {input("firstName", "First Name", "Enter first name")}
              {input("middleName", "Middle Name", "Enter middle name", false)}
              {input("lastName", "Last Name", "Enter last name")}
            </View>

            <View style={[row, { zIndex: 5 }]}>
              {select("gender", "Gender", "Select gender", GENDERS)}
              <Field
                label="Birthdate"
                required
                error={errors.birthdate}
                style={col}
              >
                <View
                  style={[
                    styles.input,
                    styles.dateBox,
                    !!errors.birthdate && styles.inputError,
                  ]}
                >
                  <TextInput
                    value={form.birthdate}
                    onChangeText={(t) => set("birthdate", maskDate(t))}
                    placeholder="mm / dd / yyyy"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    maxLength={10}
                    style={styles.dateInput}
                  />
                  <MaterialCommunityIcons
                    name="calendar-month"
                    size={20}
                    color="#000"
                  />
                </View>
              </Field>
              {wide && <View style={{ flex: 1 }} />}
            </View>

            {submitError ? (
              <Text style={styles.error}>{submitError}</Text>
            ) : null}

            {/* Actions */}
            <View style={styles.actions}>
              <Pressable style={styles.btn} onPress={clear}>
                <MaterialCommunityIcons name="close" size={18} color="#fff" />
                <Text style={styles.btnText}>Clear form</Text>
              </Pressable>
              <Pressable
                style={[styles.btn, saving && { opacity: 0.6 }]}
                onPress={submit}
                disabled={saving}
              >
                <MaterialCommunityIcons
                  name="file-document"
                  size={18}
                  color="#fff"
                />
                <Text style={styles.btnText}>
                  {saving ? "Saving..." : "Submit"}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function SectionBar({
  title,
  icon,
  style,
}: {
  title: string;
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  style?: object;
}) {
  return (
    <LinearGradient
      colors={["#FDE8E8", "#FFFFFF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[styles.sectionBar, style]}
    >
      {icon ? (
        <MaterialCommunityIcons name={icon} size={22} color={MAROON} />
      ) : (
        <View style={{ width: 22 }} />
      )}
      <Text style={styles.sectionText}>{title}</Text>
    </LinearGradient>
  );
}

function Field({
  label,
  required,
  error,
  children,
  style,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  style?: object;
}) {
  return (
    <View style={[{ marginBottom: 4 }, style]}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={{ color: MAROON }}>*</Text>}
      </Text>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

function Select({
  value,
  placeholder,
  options,
  open,
  hasError,
  onToggle,
  onChange,
}: {
  value: string;
  placeholder: string;
  options: string[];
  open: boolean;
  hasError: boolean;
  onToggle: () => void;
  onChange: (v: string) => void;
}) {
  return (
    <View style={{ position: "relative", zIndex: open ? 50 : 1 }}>
      <Pressable
        onPress={onToggle}
        style={[styles.input, styles.select, hasError && styles.inputError]}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            fontSize: 14,
            color: value ? "#111827" : "#9CA3AF",
          }}
        >
          {value || placeholder}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={18} color="#111827" />
      </Pressable>
      {open && (
        <View style={styles.menu}>
          {options.map((opt) => (
            <Pressable
              key={opt}
              onPress={() => onChange(opt)}
              style={[
                styles.menuItem,
                opt === value && { backgroundColor: "#FFE9E9" },
              ]}
            >
              <Text style={{ fontSize: 14 }}>{opt}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 820,
    maxHeight: "92%",
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5C9C9",
  },
  header: {
    backgroundColor: MAROON,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: { color: "#fff", fontSize: 28, fontWeight: "800" },
  closeBtn: {
    position: "absolute",
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },

  body: { padding: 18, paddingBottom: 24 },

  sectionBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  sectionText: { color: MAROON, fontSize: 16, fontWeight: "800" },

  row: { gap: 16, marginBottom: 14 },
  rowWide: { flexDirection: "row", alignItems: "flex-start" },
  rowNarrow: { flexDirection: "column" },

  label: { fontSize: 14, fontWeight: "700", marginBottom: 6, color: "#000" },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    backgroundColor: "#fff",
  },
  inputError: { borderColor: "#EF4444" },
  error: { color: "#EF4444", fontSize: 12, marginTop: 4 },

  select: { flexDirection: "row", alignItems: "center", gap: 8 },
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
    zIndex: 60,
    elevation: 8,
  },
  menuItem: { paddingVertical: 10, paddingHorizontal: 12 },

  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  dateInput: { flex: 1, fontSize: 14, outlineStyle: "none" } as any,

  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: MAROON,
    borderRadius: 8,
    paddingHorizontal: 18,
    height: 44,
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
