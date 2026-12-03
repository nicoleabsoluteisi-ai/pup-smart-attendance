import "./global.css";
import React, { useState } from "react";
import { View, ScrollView, Pressable, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import UserRegistration from "./src/components/user.registration.page/UserRegistration";
import Sidebar from "./src/components/dashboard.page/Sidebar";
import Header from "./src/components/dashboard.page/Header";
import StatCard from "./src/components/dashboard.page/StatCard";
import AttendanceTrend from "./src/components/dashboard.page/AttendanceTrend";
import StatusDistribution from "./src/components/dashboard.page/StatusDistribution";
import AttendanceTable from "./src/components/dashboard.page/AttendanceTable";
import Reports from "./src/components/reports.page/Reports";
import Settings from "./src/components/settings.page/Settings";
import AttendanceRecord from "./src/components/attendance.record.page/AttendanceRecord";
import History from "./src/components/history.page/History";
import ClassDetail from "./src/components/class.detail.page/ClassDetail";
import AttendanceDetail from "./src/components/attendance.detail.page/AttendanceDetail";
import { stats } from "./src/data/mock";

const WIDE_BREAKPOINT = 900;

export default function App() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  const [active, setActive] = useState("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailView, setDetailView] = useState<{ type: "class" | "attendance"; className: string } | null>(null);

  const menuButton = !isWide && (
    <Pressable
      onPress={() => setDrawerOpen(true)}
      className="mb-3 self-start rounded-lg bg-maroon p-2"
    >
      <MaterialCommunityIcons name="menu" size={24} color="#fff" />
    </Pressable>
  );

  const dashboard = (
    <ScrollView
      className="flex-1 bg-maroon-soft"
      contentContainerStyle={{ padding: isWide ? 28 : 16, paddingBottom: 40 }}
    >
      {menuButton}

      <Header compact={!isWide} />

      {/* Stat cards */}
      <View className="mt-6 flex-row flex-wrap gap-4">
        <StatCard
          value={stats.totalStudents}
          label="Total Students"
          icon="account-group-outline"
          iconColor="#14B8A6"
          iconBg="#E6F7F5"
        />
        <StatCard
          value={stats.presentToday}
          label="Present Today"
          icon="check-circle-outline"
          iconColor="#22C55E"
          iconBg="#FDEEEE"
        />
        <StatCard
          value={stats.lateToday}
          label="Late Today"
          icon="clock-outline"
          iconColor="#FFCC00"
          iconBg="#FDEEEE"
        />
        <StatCard
          value={stats.absentToday}
          label="Absent Today"
          icon="close-circle"
          iconColor="#EF4444"
          iconBg="#FDEEEE"
        />
      </View>

      {/* Charts */}
      <View className="mt-6 flex-row flex-wrap gap-4">
        <AttendanceTrend />
        <StatusDistribution />
      </View>

      {/* Table */}
      <View className="mt-6">
        <AttendanceTable />
      </View>
    </ScrollView>
  );

  const registration = (
    <View className="flex-1 bg-maroon-soft">
      {!isWide && (
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          {menuButton}
        </View>
      )}
      <UserRegistration />
    </View>
  );

  const reports = (
    <View className="flex-1 bg-maroon-soft">
      {!isWide && (
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          {menuButton}
        </View>
      )}
      <Reports compact={!isWide} />
    </View>
  );

  const settings = (
    <View className="flex-1 bg-maroon-soft">
      {!isWide && (
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          {menuButton}
        </View>
      )}
      <Settings compact={!isWide} />
    </View>
  );

  const attendanceRecord = (
    <View className="flex-1 bg-maroon-soft">
      {!isWide && (
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          {menuButton}
        </View>
      )}
      <AttendanceRecord
        compact={!isWide}
        onViewClass={(className) => setDetailView({ type: "class", className })}
        onViewAttendance={(className) => setDetailView({ type: "attendance", className })}
      />
    </View>
  );

  const history = (
    <View className="flex-1 bg-maroon-soft">
      {!isWide && (
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          {menuButton}
        </View>
      )}
      <History compact={!isWide} />
    </View>
  );

  const content =
    detailView
      ? detailView.type === "class"
        ? <ClassDetail className={detailView.className} onBack={() => setDetailView(null)} compact={!isWide} />
        : <AttendanceDetail className={detailView.className} onBack={() => setDetailView(null)} compact={!isWide} />
      : active === "registration"
      ? registration
      : active === "reports"
      ? reports
      : active === "settings"
      ? settings
      : active === "records"
      ? attendanceRecord
      : active === "history"
      ? history
      : dashboard;

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-maroon-soft">
        <StatusBar style="dark" />
        <View className="flex-1 flex-row">
          {isWide && <Sidebar active={active} onSelect={setActive} />}
          <View className="flex-1">{content}</View>

          {/* Slide-over drawer for phones / narrow screens */}
          {!isWide && drawerOpen && (
            <View className="absolute inset-0 flex-row">
              <Sidebar
                active={active}
                onSelect={(k) => {
                  setActive(k);
                  setDrawerOpen(false);
                }}
              />
              <Pressable
                className="flex-1 bg-black/40"
                onPress={() => setDrawerOpen(false)}
              />
            </View>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
