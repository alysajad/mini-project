import React from 'react';
import { View, Text } from 'react-native';
import { WashCycle } from '../types/Cycle';
import { Thermometer, RotateCw, Clock, FlaskConical, Droplets, Waves, Timer, RefreshCw } from 'lucide-react-native';
import tw from '../lib/tailwind';

interface Props {
  cycle: WashCycle;
  title?: string;
}

export default function CycleCard({ cycle, title = 'Recommended Cycle' }: Props) {
  return (
    <View style={tw`bg-white rounded-2xl p-5 shadow-sm`}>
      <View style={tw`flex-row items-center justify-between mb-4`}>
        <Text style={tw`text-lg font-bold text-gray-800`}>{title}</Text>
        <View style={tw`bg-secondary/15 px-3 py-1 rounded-full`}>
          <Text style={tw`text-secondary text-xs font-bold`}>AI PREDICTED</Text>
        </View>
      </View>

      <View style={tw`gap-3`}>
        <ParamRow
          icon={<Thermometer size={18} color="#FF6B6B" />}
          label="Temperature"
          value={`${cycle.temperature}°C`}
        />
        <ParamRow
          icon={<RotateCw size={18} color="#6366F1" />}
          label="Spin Speed"
          value={`${cycle.spinSpeed} RPM`}
        />
        <ParamRow
          icon={<Clock size={18} color="#2A7FFF" />}
          label="Total Duration"
          value={`${cycle.duration} min`}
        />
        <ParamRow
          icon={<Timer size={18} color="#D97706" />}
          label="Soak Time"
          value={`${cycle.soakTime} min`}
        />
        <ParamRow
          icon={<FlaskConical size={18} color="#00C9A7" />}
          label="Detergent"
          value={`${cycle.detergent} ml`}
        />
        <ParamRow
          icon={<Droplets size={18} color="#3B82F6" />}
          label="Water Usage"
          value={`${cycle.water} L`}
        />
        <ParamRow
          icon={<RefreshCw size={18} color="#8B5CF6" />}
          label="Wash Cycles"
          value={`${cycle.washCycles}`}
        />
        {cycle.agitationPattern && (
          <ParamRow
            icon={<Waves size={18} color="#EC4899" />}
            label="Mechanical Action"
            value={cycle.agitationPattern}
          />
        )}
      </View>
    </View>
  );
}

function ParamRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={tw`flex-row items-center justify-between py-2 border-b border-gray-50`}>
      <View style={tw`flex-row items-center gap-3`}>
        <View style={tw`bg-gray-50 p-2 rounded-xl`}>{icon}</View>
        <Text style={tw`text-gray-500 text-sm`}>{label}</Text>
      </View>
      <Text style={tw`font-bold text-gray-800`}>{value}</Text>
    </View>
  );
}
