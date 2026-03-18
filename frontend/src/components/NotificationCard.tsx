import React from 'react';
import { View, Text } from 'react-native';
import { AppNotification } from '../types/Cycle';
import { CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react-native';
import tw from '../lib/tailwind';

interface Props {
  notification: AppNotification;
}

const typeConfig: Record<string, { color: string; bgColor: string; Icon: any }> = {
  success: { color: '#00C9A7', bgColor: '#00C9A710', Icon: CheckCircle },
  warning: { color: '#F59E0B', bgColor: '#F59E0B10', Icon: AlertTriangle },
  info: { color: '#2A7FFF', bgColor: '#2A7FFF10', Icon: Info },
  error: { color: '#FF6B6B', bgColor: '#FF6B6B10', Icon: XCircle },
};

export default function NotificationCard({ notification }: Props) {
  const config = typeConfig[notification.type] || typeConfig.info;
  const { Icon } = config;

  return (
    <View style={[tw`bg-white rounded-2xl p-4 mb-3 flex-row items-start gap-3`, { shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 }]}>
      <View style={[tw`p-2.5 rounded-xl`, { backgroundColor: config.bgColor }]}>
        <Icon size={20} color={config.color} />
      </View>
      <View style={tw`flex-1`}>
        <Text style={tw`font-bold text-gray-800 text-sm`}>{notification.title}</Text>
        <Text style={tw`text-gray-500 text-xs mt-0.5 leading-4`}>{notification.message}</Text>
        <Text style={tw`text-gray-300 text-xs mt-2`}>
          {new Date(notification.timestamp).toLocaleString()}
        </Text>
      </View>
    </View>
  );
}
