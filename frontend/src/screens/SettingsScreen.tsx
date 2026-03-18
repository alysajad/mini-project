import React, { useState } from 'react';
import { View, Text, ScrollView, Switch, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Settings, Wifi, Bell, Moon, Info, ChevronRight } from 'lucide-react-native';
import tw from '../lib/tailwind';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [apiUrl, setApiUrl] = useState('http://localhost:8001');
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [editing, setEditing] = useState(false);

  const handleSaveUrl = () => {
    setEditing(false);
    Alert.alert('Saved', `API URL changed to: ${apiUrl}`);
  };

  return (
    <ScrollView
      style={tw`flex-1 bg-surface`}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 100 }}
    >
      <View style={tw`p-5`}>
        {/* Header */}
        <View style={tw`flex-row items-center gap-3 mb-6`}>
          <View style={tw`bg-gray-200 p-2.5 rounded-xl`}>
            <Settings size={22} color="#64748B" />
          </View>
          <View>
            <Text style={tw`text-2xl font-bold text-gray-800`}>Settings</Text>
            <Text style={tw`text-gray-400 text-xs`}>App configuration</Text>
          </View>
        </View>

        {/* Machine Connection */}
        <Text style={tw`text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>
          Connection
        </Text>
        <View style={tw`bg-white rounded-2xl p-5 mb-5`}>
          <View style={tw`flex-row items-center gap-3 mb-3`}>
            <Wifi size={18} color="#2A7FFF" />
            <Text style={tw`text-base font-bold text-gray-800`}>Machine Connection</Text>
          </View>
          {editing ? (
            <View style={tw`gap-3`}>
              <TextInput
                value={apiUrl}
                onChangeText={setApiUrl}
                style={tw`bg-gray-50 px-4 py-3 rounded-xl text-gray-800 border border-gray-200`}
                placeholder="http://192.168.x.x:8001"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <View style={tw`flex-row gap-2`}>
                <TouchableOpacity
                  onPress={handleSaveUrl}
                  style={tw`flex-1 bg-primary py-3 rounded-xl items-center`}
                >
                  <Text style={tw`text-white font-bold`}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setEditing(false)}
                  style={tw`flex-1 bg-gray-100 py-3 rounded-xl items-center`}
                >
                  <Text style={tw`text-gray-600 font-bold`}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setEditing(true)}
              style={tw`flex-row justify-between items-center`}
            >
              <Text style={tw`text-gray-500 text-sm flex-1`}>{apiUrl}</Text>
              <ChevronRight size={16} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Preferences */}
        <Text style={tw`text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>
          Preferences
        </Text>
        <View style={tw`bg-white rounded-2xl mb-5`}>
          <ToggleRow
            icon={<Bell size={18} color="#F59E0B" />}
            label="Notifications"
            description="Receive wash alerts"
            value={notifications}
            onToggle={setNotifications}
          />
          <View style={tw`border-t border-gray-50`} />
          <ToggleRow
            icon={<Moon size={18} color="#6366F1" />}
            label="Dark Mode"
            description="Coming soon"
            value={darkMode}
            onToggle={setDarkMode}
          />
        </View>

        {/* About */}
        <Text style={tw`text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1`}>
          About
        </Text>
        <View style={tw`bg-white rounded-2xl p-5`}>
          <View style={tw`flex-row items-center gap-3 mb-3`}>
            <Info size={18} color="#94A3B8" />
            <Text style={tw`text-base font-bold text-gray-800`}>App Information</Text>
          </View>
          <InfoRow label="App Name" value="Smart Washer" />
          <InfoRow label="Version" value="1.0.0" />
          <InfoRow label="Platform" value="Android" />
          <InfoRow label="Framework" value="React Native (Expo)" />
        </View>
      </View>
    </ScrollView>
  );
}

function ToggleRow({
  icon,
  label,
  description,
  value,
  onToggle,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <View style={tw`flex-row justify-between items-center p-5`}>
      <View style={tw`flex-row items-center gap-3 flex-1`}>
        {icon}
        <View>
          <Text style={tw`text-base font-bold text-gray-800`}>{label}</Text>
          <Text style={tw`text-gray-400 text-xs`}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ true: '#2A7FFF', false: '#E2E8F0' }}
        thumbColor="white"
      />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={tw`flex-row justify-between py-2`}>
      <Text style={tw`text-gray-500 text-sm`}>{label}</Text>
      <Text style={tw`text-gray-800 font-medium text-sm`}>{value}</Text>
    </View>
  );
}
