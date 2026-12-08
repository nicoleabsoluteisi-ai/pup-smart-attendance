import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import SettingsHeader from "./SettingsHeader";
import TabNavigation from "./TabNavigation";
import General from "./General";
import AttendanceRules from "./AttendanceRules";
import SystemStatus from "./SystemStatus";

export default function Settings({ compact = false }: { compact?: boolean }) {
  const [activeTab, setActiveTab] = useState("General");

  const renderTabContent = () => {
    switch (activeTab) {
      case "General":
        return <General />;
      case "Attendance Rules":
        return <AttendanceRules />;
      case "System Status":
        return <SystemStatus />;
      default:
        return <General />;
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-maroon-soft"
      contentContainerStyle={{ padding: compact ? 16 : 28, paddingBottom: 40 }}
    >
      <SettingsHeader compact={compact} />
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      {renderTabContent()}
    </ScrollView>
  );
}
