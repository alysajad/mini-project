import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Clock, Droplets, FlaskConical, ChevronDown, ChevronUp } from 'lucide-react-native';
import tw from '../lib/tailwind';
import { api } from '../services/api';
import { WashHistoryEntry } from '../types/Cycle';

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [history, setHistory] = useState<WashHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getWashHistory();
      setHistory(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const renderItem = ({ item }: { item: WashHistoryEntry }) => {
    const isExpanded = expandedId === item.id;
    const date = new Date(item.date);
    const dateStr = date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <TouchableOpacity
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
        activeOpacity={0.7}
        style={tw`bg-white rounded-2xl p-4 mb-3`}
      >
        {/* Header Row */}
        <View style={tw`flex-row justify-between items-center`}>
          <View style={tw`flex-1`}>
            <Text style={tw`font-bold text-gray-800 text-base`}>{item.cycleUsed}</Text>
            <Text style={tw`text-gray-400 text-xs mt-0.5`}>{dateStr} at {timeStr}</Text>
          </View>
          <View style={tw`flex-row items-center gap-2`}>
            <View style={tw`bg-primary/10 px-3 py-1 rounded-full`}>
              <Text style={tw`text-primary text-xs font-bold`}>{item.duration}m</Text>
            </View>
            {isExpanded ? (
              <ChevronUp size={18} color="#94A3B8" />
            ) : (
              <ChevronDown size={18} color="#94A3B8" />
            )}
          </View>
        </View>

        {/* Expanded Details */}
        {isExpanded && (
          <View style={tw`mt-4 pt-4 border-t border-gray-100`}>
            <DetailRow
              icon={<View style={tw`w-2 h-2 rounded-full bg-primary`} />}
              label="Fabric Detected"
              value={item.fabricDetected}
            />
            <DetailRow
              icon={<Droplets size={14} color="#2A7FFF" />}
              label="Water Consumed"
              value={`${item.waterConsumed} L`}
            />
            <DetailRow
              icon={<FlaskConical size={14} color="#00C9A7" />}
              label="Detergent Used"
              value={`${item.detergentConsumed} ml`}
            />
            <DetailRow
              icon={<Clock size={14} color="#8B5CF6" />}
              label="Total Duration"
              value={`${item.duration} min`}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[tw`flex-1 bg-surface`, { paddingTop: insets.top }]}>
      <View style={tw`p-5 pb-2`}>
        <Text style={tw`text-2xl font-bold text-gray-800`}>Wash History</Text>
        <Text style={tw`text-gray-400 text-xs mt-0.5`}>Previous wash sessions</Text>
      </View>
      <FlatList
        data={history}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchHistory} />}
        ListEmptyComponent={
          <View style={tw`items-center py-20`}>
            <Text style={tw`text-gray-400`}>No wash history yet.</Text>
          </View>
        }
      />
    </View>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={tw`flex-row justify-between items-center py-2`}>
      <View style={tw`flex-row items-center gap-2`}>
        {icon}
        <Text style={tw`text-gray-500 text-sm`}>{label}</Text>
      </View>
      <Text style={tw`font-bold text-gray-800 text-sm`}>{value}</Text>
    </View>
  );
}
