import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Play, Square, Bell, Sparkles } from 'lucide-react-native';
import tw from '../lib/tailwind';
import { api } from '../services/api';
import { MachineState } from '../types/Machine';
import { AppNotification } from '../types/Cycle';
import MachineStatusCard from '../components/MachineStatusCard';
import NotificationCard from '../components/NotificationCard';

export default function DashboardScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [machine, setMachine] = useState<MachineState | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [machineData, notifData] = await Promise.all([
        api.getMachineStatus(),
        api.getNotifications(),
      ]);
      setMachine(machineData);
      setNotifications(notifData.slice(0, 3));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    const result = await api.startWash();
    setMachine(result);
  };

  const handleStop = async () => {
    const result = await api.stopWash();
    setMachine(result);
  };

  if (!machine) {
    return (
      <View style={tw`flex-1 justify-center items-center bg-surface`}>
        <Text style={tw`text-gray-400`}>Connecting to machine...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={tw`flex-1 bg-surface`}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
    >
      <View style={tw`p-5`}>
        {/* Header */}
        <View style={tw`flex-row justify-between items-center mb-5`}>
          <View>
            <Text style={tw`text-2xl font-bold text-gray-800`}>Smart Washer</Text>
            <Text style={tw`text-gray-400 text-xs mt-0.5`}>AI-Powered Laundry</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={tw`bg-white p-3 rounded-xl`}
          >
            <Bell size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Status Card */}
        <MachineStatusCard machine={machine} />

        {/* Action Buttons */}
        <View style={tw`flex-row gap-3 mt-5`}>
          {machine.status === 'idle' ? (
            <TouchableOpacity
              onPress={handleStart}
              style={tw`flex-1 bg-primary py-4 rounded-2xl flex-row items-center justify-center gap-2`}
            >
              <Play size={20} color="white" fill="white" />
              <Text style={tw`text-white font-bold text-base`}>Start Wash</Text>
            </TouchableOpacity>
          ) : machine.status !== 'completed' ? (
            <TouchableOpacity
              onPress={handleStop}
              style={tw`flex-1 bg-alert py-4 rounded-2xl flex-row items-center justify-center gap-2`}
            >
              <Square size={18} color="white" fill="white" />
              <Text style={tw`text-white font-bold text-base`}>Stop</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleStop}
              style={tw`flex-1 bg-secondary py-4 rounded-2xl flex-row items-center justify-center gap-2`}
            >
              <Text style={tw`text-white font-bold text-base`}>Reset Machine</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Nav to Fabric Analysis */}
        <TouchableOpacity
          onPress={() => navigation.navigate('FabricAnalysis')}
          style={tw`mt-5 bg-white p-4 rounded-2xl flex-row items-center gap-4`}
        >
          <View style={tw`bg-primary/10 p-3 rounded-xl`}>
            <Sparkles size={22} color="#2A7FFF" />
          </View>
          <View style={tw`flex-1`}>
            <Text style={tw`font-bold text-gray-800`}>AI Fabric Analysis</Text>
            <Text style={tw`text-gray-400 text-xs mt-0.5`}>
              View detected fabrics & recommended cycle
            </Text>
          </View>
        </TouchableOpacity>

        {/* Recent Notifications */}
        {notifications.length > 0 && (
          <View style={tw`mt-6`}>
            <Text style={tw`text-lg font-bold text-gray-800 mb-3`}>Recent Alerts</Text>
            {notifications.map((n) => (
              <NotificationCard key={n.id} notification={n} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
