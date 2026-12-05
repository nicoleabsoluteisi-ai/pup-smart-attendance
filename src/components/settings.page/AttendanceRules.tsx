import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface RuleInputProps {
  label: string;
  description: string;
  value: number;
  unit: string;
  onIncrement: () => void;
  onDecrement: () => void;
}

function RuleInput({ label, description, value, unit, onIncrement, onDecrement }: RuleInputProps) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-bold text-maroon">{label}</Text>
      <Text className="mt-1 text-xs text-gray-600">{description}</Text>
      <View className="mt-2 flex-row items-center gap-3">
        <Pressable onPress={onDecrement} className="h-10 w-10 items-center justify-center rounded-lg border border-maroon bg-maroon-soft">
          <MaterialCommunityIcons name="minus" size={20} color="#800000" />
        </Pressable>
        <View className="h-10 w-16 items-center justify-center rounded-lg border border-maroon-border bg-white">
          <Text className="text-base font-bold text-black">{value}</Text>
        </View>
        <Pressable onPress={onIncrement} className="h-10 w-10 items-center justify-center rounded-lg border border-maroon bg-maroon-soft">
          <MaterialCommunityIcons name="plus" size={20} color="#800000" />
        </Pressable>
        <Text className="text-sm font-semibold text-gray-700">{unit}</Text>
      </View>
    </View>
  );
}

export default function AttendanceRules() {
  const [applySameRules, setApplySameRules] = useState(true);
  const [lateAfter, setLateAfter] = useState(4);
  const [absentAfter, setAbsentAfter] = useState(10);
  const [allowTappingBefore, setAllowTappingBefore] = useState(15);
  const [ignoreRepeatTaps, setIgnoreRepeatTaps] = useState(5);
  const [countLateAsAttended, setCountLateAsAttended] = useState(true);

  return (
    <View className="mt-6 flex-col gap-6">
      {/* Apply same rules to all classes */}
      <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-lg font-bold text-maroon">Apply the same rules to all my classes</Text>
            <Text className="mt-1 text-sm text-gray-600">One set of rules is used for all 6 of your classes.</Text>
          </View>
          <Pressable
            onPress={() => setApplySameRules(!applySameRules)}
            className={`h-12 w-20 items-center justify-center rounded-full ${
              applySameRules ? "bg-maroon" : "bg-gray-300"
            }`}
          >
            <View
              className={`h-6 w-6 rounded-full bg-white ${
                applySameRules ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </Pressable>
        </View>
      </View>

      {/* Rules for all classes */}
      <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
        <Text className="text-lg font-bold text-maroon">Rules for all classes</Text>
        <Text className="mt-1 text-sm text-gray-600">These apply to every class you handle.</Text>

        <View className="mt-4">
          <RuleInput
            label="Late after"
            description="Students who tap in after this many minutes are marked Late."
            value={lateAfter}
            unit="min"
            onIncrement={() => setLateAfter(lateAfter + 1)}
            onDecrement={() => setLateAfter(Math.max(0, lateAfter - 1))}
          />
          <RuleInput
            label="Absent after"
            description="Students who tap in after this, or never tap, are marked Absent."
            value={absentAfter}
            unit="min"
            onIncrement={() => setAbsentAfter(absentAfter + 1)}
            onDecrement={() => setAbsentAfter(Math.max(0, absentAfter - 1))}
          />
          <RuleInput
            label="Allow tapping before class"
            description="How early students can tap in before the class starts."
            value={allowTappingBefore}
            unit="min"
            onIncrement={() => setAllowTappingBefore(allowTappingBefore + 1)}
            onDecrement={() => setAllowTappingBefore(Math.max(0, allowTappingBefore - 1))}
          />
        </View>
      </View>

      {/* Other options */}
      <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
        <Text className="text-lg font-bold text-maroon">Other options</Text>
        <Text className="mt-1 text-sm text-gray-600">These apply to all classes.</Text>

        <View className="mt-4">
          <RuleInput
            label="Ignore repeat taps"
            description="Stops one card from being counted twice in a row."
            value={ignoreRepeatTaps}
            unit="sec"
            onIncrement={() => setIgnoreRepeatTaps(ignoreRepeatTaps + 1)}
            onDecrement={() => setIgnoreRepeatTaps(Math.max(0, ignoreRepeatTaps - 1))}
          />

          <View className="mt-4 flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-sm font-bold text-maroon">Count late as attended</Text>
              <Text className="mt-1 text-xs text-gray-600">Late students are included in the attendance rate.</Text>
            </View>
            <Pressable
              onPress={() => setCountLateAsAttended(!countLateAsAttended)}
              className={`h-12 w-20 items-center justify-center rounded-full ${
                countLateAsAttended ? "bg-maroon" : "bg-gray-300"
              }`}
            >
              <View
                className={`h-6 w-6 rounded-full bg-white ${
                  countLateAsAttended ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}
