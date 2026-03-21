import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Loader } from 'lucide-react-native';
import tw from '../lib/tailwind';
import { api } from '../services/api';
import { MachineState } from '../types/Machine';
import ProgressRing from '../components/ProgressRing';
import StepIndicator from '../components/StepIndicator';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0 && secs === 0) return '--:--';
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function WashProgressScreen() {
  const insets = useSafeAreaInsets();
  const [machine, setMachine] = useState<MachineState | null>(null);
  const [loading, setLoading] = useState(false);
  const [totalDuration, setTotalDuration] = useState(1);
  const [localTime, setLocalTime] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await api.getMachineStatus();
      setMachine(data);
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

  // Sync local time with backend polling
  useEffect(() => {
    if (machine) {
      setLocalTime(machine.timeRemaining);
    }
  }, [machine?.timeRemaining]);

  // Local 1-second smooth countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (machine?.status !== 'idle' && machine?.status !== 'completed' && localTime > 0) {
      interval = setInterval(() => {
        setLocalTime((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [machine?.status, localTime === 0]);

  useEffect(() => {
    if (machine?.timeRemaining && machine.timeRemaining > totalDuration) {
      setTotalDuration(machine.timeRemaining);
    }
  }, [machine?.timeRemaining]);

  const progress = machine
    ? localTime > 0
      ? 1 - localTime / totalDuration
      : machine.status === 'completed'
      ? 1
      : 0
    : 0;

  const progressColor =
    machine?.status === 'completed'
      ? '#00C9A7'
      : machine?.status === 'error'
      ? '#FF6B6B'
      : '#2A7FFF';

  return (
    <ScrollView
      style={tw`flex-1 bg-surface`}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
    >
      <View style={tw`p-5`}>
        {/* Header */}
        <View style={tw`flex-row items-center gap-3 mb-6`}>
          <View style={tw`bg-primary/10 p-2.5 rounded-xl`}>
            <Loader size={22} color="#2A7FFF" />
          </View>
          <View>
            <Text style={tw`text-2xl font-bold text-gray-800`}>Wash Progress</Text>
            <Text style={tw`text-gray-400 text-xs`}>Real-time monitoring</Text>
          </View>
        </View>

        {machine ? (
          <>
            {/* Progress Ring */}
            <View style={tw`items-center mb-8`}>
              <ProgressRing
                progress={progress}
                size={220}
                strokeWidth={14}
                color={progressColor}
                label={formatTime(localTime)}
                sublabel={
                  machine.status === 'idle'
                    ? 'Ready'
                    : machine.status === 'completed'
                    ? 'Complete!'
                    : 'Remaining'
                }
              />

              {/* Current Stage */}
              <View
                style={[
                  tw`mt-5 px-6 py-2.5 rounded-full`,
                  { backgroundColor: progressColor + '15' },
                ]}
              >
                <Text style={[tw`font-bold text-sm uppercase tracking-wider`, { color: progressColor }]}>
                  {machine.stage || machine.status}
                </Text>
              </View>

              {machine.currentCycle !== 'None' && (
                <Text style={tw`text-gray-400 text-sm mt-2`}>
                  Cycle: {machine.currentCycle}
                </Text>
              )}
            </View>

            {/* Step Indicator */}
            <View style={tw`bg-white rounded-2xl p-5 shadow-sm mb-5`}>
              <Text style={tw`text-sm font-bold text-gray-800 mb-4`}>Wash Stages</Text>
              <StepIndicator currentStatus={machine.status} />
            </View>

            {/* Stats Grid */}
            <View style={tw`flex-row flex-wrap gap-3`}>
              <StatBox label="Water Used" value={`${machine.waterUsage} L`} color="#2A7FFF" />
              <StatBox label="Detergent" value={`${machine.detergentUsage} ml`} color="#00C9A7" />
              <StatBox label="Temperature" value={`${machine.temperature}°C`} color="#FF6B6B" />
              <StatBox label="Load" value={`${machine.loadWeight} kg`} color="#8B5CF6" />
            </View>
          </>
        ) : (
          <View style={tw`items-center py-20`}>
            <Text style={tw`text-gray-400`}>Connecting to machine...</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={[tw`bg-white rounded-2xl p-4 shadow-sm`, { width: '48%' }]}>
      <View style={[tw`w-8 h-1 rounded-full mb-2`, { backgroundColor: color }]} />
      <Text style={tw`text-xl font-bold text-gray-800`}>{value}</Text>
      <Text style={tw`text-gray-400 text-xs mt-0.5`}>{label}</Text>
    </View>
  );
}
