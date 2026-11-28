import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { navItems } from "../../data/mock";

interface Props {
  active: string;
  onSelect: (key: string) => void;
  onLogout?: () => void;
}

export default function Sidebar({ active, onSelect, onLogout }: Props) {
  return (
    <LinearGradient
      colors={["#F0C4C4", "#B05555", "#800000", "#800000"]}
      locations={[0, 0.3, 0.6, 1]}
      style={{ width: 250, height: "100%" }}
    >
      <View className="flex-1 px-5 pt-14 pb-6">
        {/* Logo placeholder — replace with the PUP seal image in /assets */}
        <View className="items-center">
          <View className="h-[120px] w-[120px] items-center justify-center rounded-full bg-maroon border-4 border-white">
            <MaterialCommunityIcons name="star" size={72} color="#F5C400" />
          </View>
          <Text className="mt-5 text-center text-lg font-bold text-white">
            PUP
          </Text>
          <Text className="text-center text-lg font-bold text-white">
            Smart Attendance
          </Text>
        </View>

        <View className="mt-8">
          {navItems.map((item) => {
            const isActive = item.key === active;
            return (
              <Pressable
                key={item.key}
                onPress={() => onSelect(item.key)}
                className={`mb-3 flex-row items-center rounded-xl px-3 py-3 ${
                  isActive ? "bg-white/25" : ""
                }`}
              >
                <MaterialCommunityIcons
                  name={item.icon}
                  size={26}
                  color="#fff"
                />
                <Text className="ml-3 text-lg font-bold text-white">
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-1" />

        <Pressable onPress={onLogout} className="flex-row items-center px-3">
          <MaterialCommunityIcons name="logout" size={24} color="#fff" />
          <Text className="ml-3 text-base font-bold text-white">Logout</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}
