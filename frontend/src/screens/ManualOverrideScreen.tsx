import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sliders, Send } from 'lucide-react-native';
import tw from '../lib/tailwind';
import { api } from '../services/api';
import { WashCycle } from '../types/Cycle';

const TEMP_OPTIONS = [20, 30, 40, 60, 90];
const SPIN_OPTIONS = [400, 600, 800, 1000, 1200];
const DURATION_OPTIONS = [15, 30, 45, 60, 90];
const WATER_OPTIONS = [10, 15, 20, 25, 30];

export default function ManualOverrideScreen() {
  const insets = useSafeAreaInsets();
  const [cycle, setCycle] = useState<WashCycle>({
    temperature: 30,
    spinSpeed: 800,
    duration: 45,
    detergent: 35,
    water: 20,
    soakTime: 10,
    washCycles: 1,
    agitationPattern: 'Normal',
  });
  const [extraRinse, setExtraRinse] = useState(false);

  const handleSubmit = async () => {
    try {
      await api.overrideCycle(cycle);
      Alert.alert('Success', 'Override settings applied to the machine!');
    } catch {
      Alert.alert('Error', 'Failed to apply settings. Is the machine connected?');
    }
  };

  return (
    <ScrollView
      style={tw`flex-1 bg-surface`}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 100 }}
    >
      <View style={tw`p-5`}>
        {/* Header */}
        <View style={tw`flex-row items-center gap-3 mb-6`}>
          <View style={tw`bg-primary/10 p-2.5 rounded-xl`}>
            <Sliders size={22} color="#2A7FFF" />
          </View>
          <View>
            <Text style={tw`text-2xl font-bold text-gray-800`}>Manual Override</Text>
            <Text style={tw`text-gray-400 text-xs`}>Customize AI settings</Text>
          </View>
        </View>

        {/* Temperature */}
        <SectionCard title="Temperature" value={`${cycle.temperature}°C`}>
          <View style={tw`flex-row gap-2 flex-wrap`}>
            {TEMP_OPTIONS.map((t) => (
              <OptionChip
                key={t}
                label={`${t}°C`}
                selected={cycle.temperature === t}
                color="#FF6B6B"
                onPress={() => setCycle({ ...cycle, temperature: t })}
              />
            ))}
          </View>
        </SectionCard>

        {/* Spin Speed */}
        <SectionCard title="Spin Speed" value={`${cycle.spinSpeed} RPM`}>
          <View style={tw`flex-row gap-2 flex-wrap`}>
            {SPIN_OPTIONS.map((s) => (
              <OptionChip
                key={s}
                label={`${s}`}
                selected={cycle.spinSpeed === s}
                color="#6366F1"
                onPress={() => setCycle({ ...cycle, spinSpeed: s })}
              />
            ))}
          </View>
        </SectionCard>

        {/* Duration */}
        <SectionCard title="Duration" value={`${cycle.duration} min`}>
          <View style={tw`flex-row gap-2 flex-wrap`}>
            {DURATION_OPTIONS.map((d) => (
              <OptionChip
                key={d}
                label={`${d}m`}
                selected={cycle.duration === d}
                color="#2A7FFF"
                onPress={() => setCycle({ ...cycle, duration: d })}
              />
            ))}
          </View>
        </SectionCard>

        {/* Water Level */}
        <SectionCard title="Water Level" value={`${cycle.water} L`}>
          <View style={tw`flex-row gap-2 flex-wrap`}>
            {WATER_OPTIONS.map((w) => (
              <OptionChip
                key={w}
                label={`${w}L`}
                selected={cycle.water === w}
                color="#00C9A7"
                onPress={() => setCycle({ ...cycle, water: w })}
              />
            ))}
          </View>
        </SectionCard>

        {/* Detergent Amount */}
        <SectionCard title="Detergent Amount" value={`${cycle.detergent} ml`}>
          <View style={tw`flex-row gap-2 flex-wrap`}>
            {[20, 25, 30, 35, 40, 50].map((d) => (
              <OptionChip
                key={d}
                label={`${d}ml`}
                selected={cycle.detergent === d}
                color="#8B5CF6"
                onPress={() => setCycle({ ...cycle, detergent: d })}
              />
            ))}
          </View>
        </SectionCard>

        {/* Extra Rinse Toggle */}
        <View style={tw`bg-white rounded-2xl p-5 mb-4 flex-row justify-between items-center`}>
          <View>
            <Text style={tw`text-base font-bold text-gray-800`}>Extra Rinse</Text>
            <Text style={tw`text-gray-400 text-xs mt-0.5`}>Add an additional rinse cycle</Text>
          </View>
          <Switch
            value={extraRinse}
            onValueChange={setExtraRinse}
            trackColor={{ true: '#2A7FFF', false: '#E2E8F0' }}
            thumbColor="white"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          style={tw`bg-primary py-4 rounded-2xl flex-row items-center justify-center gap-2 mt-2`}
        >
          <Send size={18} color="white" />
          <Text style={tw`text-white font-bold text-base`}>Apply Override</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function SectionCard({ title, value, children }: { title: string; value: string; children: React.ReactNode }) {
  return (
    <View style={tw`bg-white rounded-2xl p-5 mb-4`}>
      <View style={tw`flex-row justify-between items-center mb-3`}>
        <Text style={tw`text-base font-bold text-gray-800`}>{title}</Text>
        <Text style={tw`text-primary font-bold text-sm`}>{value}</Text>
      </View>
      {children}
    </View>
  );
}

function OptionChip({
  label,
  selected,
  color,
  onPress,
}: {
  label: string;
  selected: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        tw`px-4 py-2.5 rounded-xl`,
        selected
          ? { backgroundColor: color }
          : tw`bg-gray-100`,
      ]}
    >
      <Text
        style={[
          tw`font-bold text-sm`,
          selected ? tw`text-white` : tw`text-gray-500`,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
