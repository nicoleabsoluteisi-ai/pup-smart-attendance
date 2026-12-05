import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function General() {
  const [firstName, setFirstName] = useState("Geeleyah");
  const [lastName, setLastName] = useState("Dangca");
  const [email, setEmail] = useState("geeleyahdangca@gmail.com");
  const [phone, setPhone] = useState("+(63)9275432");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveChanges = async () => {
    // Validation
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Error", "First name and last name are required.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    if (newPassword && newPassword.length < 6) {
      Alert.alert("Error", "New password must be at least 6 characters.");
      return;
    }

    if (newPassword && !currentPassword) {
      Alert.alert("Error", "Please enter your current password to change your password.");
      return;
    }

    setIsSaving(true);
    try {
      // Save to local storage (in production, this would be an API call)
      const userProfile = {
        firstName,
        lastName,
        email,
        phone,
      };

      await AsyncStorage.setItem("userProfile", JSON.stringify(userProfile));

      // Clear password fields after save
      setCurrentPassword("");
      setNewPassword("");

      Alert.alert("Success", "Your profile has been updated successfully.");
    } catch (error) {
      Alert.alert("Error", "Failed to save changes. Please try again.");
      console.error("Save error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View className="mt-6 flex-col gap-6">
      {/* Profile Section */}
      <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
        <View className="flex-row items-center">
          <MaterialCommunityIcons name="account" size={24} color="#800000" />
          <View className="ml-3">
            <Text className="text-lg font-bold text-maroon">Profile</Text>
            <Text className="text-sm text-gray-600">Update your personal details</Text>
          </View>
        </View>

        <View className="mt-4">
          {/* First Name and Last Name - Two Columns */}
          <View className="flex-row gap-4">
            <View className="flex-1">
              <Text className="mb-2 text-sm font-bold text-maroon">First Name</Text>
              <TextInput
                className="rounded-lg border border-maroon-border bg-white px-4 py-3 text-base text-black"
                value={firstName}
                onChangeText={setFirstName}
              />
            </View>
            <View className="flex-1">
              <Text className="mb-2 text-sm font-bold text-maroon">Last Name</Text>
              <TextInput
                className="rounded-lg border border-maroon-border bg-white px-4 py-3 text-base text-black"
                value={lastName}
                onChangeText={setLastName}
              />
            </View>
          </View>

          {/* Email Address */}
          <Text className="mt-4 mb-2 text-sm font-bold text-maroon">Email Address</Text>
          <TextInput
            className="rounded-lg border border-maroon-border bg-white px-4 py-3 text-base text-black"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          {/* Phone Number */}
          <Text className="mt-4 mb-2 text-sm font-bold text-maroon">Phone Number</Text>
          <TextInput
            className="rounded-lg border border-maroon-border bg-white px-4 py-3 text-base text-black"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {/* Security Section */}
      <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
        <View className="flex-row items-center">
          <MaterialCommunityIcons name="shield-lock" size={24} color="#800000" />
          <View className="ml-3">
            <Text className="text-lg font-bold text-maroon">Security</Text>
            <Text className="text-sm text-gray-600">Manage your password and security settings</Text>
          </View>
        </View>

        <View className="mt-4">
          {/* Current Password */}
          <Text className="mb-2 text-sm font-bold text-maroon">Current Password</Text>
          <TextInput
            className="rounded-lg border border-maroon-border bg-white px-4 py-3 text-base text-black"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            placeholder="Enter current password"
          />

          {/* New Password */}
          <Text className="mt-4 mb-2 text-sm font-bold text-maroon">New Password</Text>
          <TextInput
            className="rounded-lg border border-maroon-border bg-white px-4 py-3 text-base text-black"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholder="Enter new password"
          />
        </View>
      </View>

      {/* Save Button */}
      <Pressable
        onPress={handleSaveChanges}
        disabled={isSaving}
        className="rounded-xl bg-maroon px-6 py-4 shadow-md"
        style={{ elevation: 3, opacity: isSaving ? 0.6 : 1 }}
      >
        <Text className="text-center text-base font-bold text-white">
          {isSaving ? "Saving..." : "Save Changes"}
        </Text>
      </Pressable>
    </View>
  );
}
