import React from 'react';
import { View, Text } from 'react-native';
import { Check } from 'lucide-react-native';
import tw from '../lib/tailwind';
import { MachineStatus } from '../types/Machine';

const WASH_STEPS: { key: MachineStatus; label: string }[] = [
  { key: 'idle', label: 'Idle' },
  { key: 'analyzing', label: 'Analyzing' },
  { key: 'filling', label: 'Filling' },
  { key: 'washing', label: 'Washing' },
  { key: 'rinsing', label: 'Rinsing' },
  { key: 'spinning', label: 'Spinning' },
  { key: 'completed', label: 'Done' },
];

interface Props {
  currentStatus: MachineStatus;
}

export default function StepIndicator({ currentStatus }: Props) {
  const currentIndex = WASH_STEPS.findIndex((s) => s.key === currentStatus);

  return (
    <View style={tw`flex-row items-center justify-between px-2`}>
      {WASH_STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <View key={step.key} style={tw`items-center flex-1`}>
            {/* Dot / Check */}
            <View
              style={[
                tw`w-8 h-8 rounded-full items-center justify-center mb-1.5`,
                isCompleted && { backgroundColor: '#00C9A7' },
                isActive && { backgroundColor: '#2A7FFF' },
                isPending && tw`bg-gray-200`,
              ]}
            >
              {isCompleted ? (
                <Check size={14} color="white" />
              ) : isActive ? (
                <View style={tw`w-2.5 h-2.5 bg-white rounded-full`} />
              ) : (
                <View style={tw`w-2 h-2 bg-gray-400 rounded-full`} />
              )}
            </View>
            <Text
              style={[
                tw`text-xs text-center`,
                isActive && tw`text-primary font-bold`,
                isCompleted && tw`text-secondary font-medium`,
                isPending && tw`text-gray-400`,
              ]}
              numberOfLines={1}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
