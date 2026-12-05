import React from "react";
import { View, Text, Pressable } from "react-native";

interface Props {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = ["General", "Attendance Rules", "System Status"] as const;

export default function TabNavigation({ activeTab, onTabChange }: Props) {
  return (
    <View className="mt-6 flex-row gap-2">
      {tabs.map((tab) => {
        const isActive = tab === activeTab;
        return (
          <Pressable
            key={tab}
            onPress={() => onTabChange(tab)}
            className={`flex-1 rounded-lg px-4 py-3 ${
              isActive ? "bg-maroon" : "bg-white border border-maroon-border"
            }`}
          >
            <Text
              className={`text-center text-base font-bold ${
                isActive ? "text-white" : "text-maroon"
              }`}
            >
              {tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
