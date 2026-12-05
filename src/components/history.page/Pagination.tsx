import React from "react";
import { View, Text, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <View className="mt-4 flex-row items-center justify-center gap-2">
      <Pressable
        onPress={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className={`h-10 w-10 items-center justify-center rounded-lg ${
          currentPage === 1 ? "bg-gray-200" : "bg-maroon-soft border border-maroon-border"
        }`}
      >
        <MaterialCommunityIcons
          name="chevron-left"
          size={20}
          color={currentPage === 1 ? "#999" : "#800000"}
        />
      </Pressable>

      {pages.map((page) => (
        <Pressable
          key={page}
          onPress={() => onPageChange(page)}
          className={`h-10 w-10 items-center justify-center rounded-lg ${
            page === currentPage ? "bg-maroon" : "bg-white border border-maroon-border"
          }`}
        >
          <Text
            className={`text-sm font-bold ${
              page === currentPage ? "text-white" : "text-maroon"
            }`}
          >
            {page}
          </Text>
        </Pressable>
      ))}

      <Pressable
        onPress={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className={`h-10 w-10 items-center justify-center rounded-lg ${
          currentPage === totalPages ? "bg-gray-200" : "bg-maroon-soft border border-maroon-border"
        }`}
      >
        <MaterialCommunityIcons
          name="chevron-right"
          size={20}
          color={currentPage === totalPages ? "#999" : "#800000"}
        />
      </Pressable>
    </View>
  );
}
