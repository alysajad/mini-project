import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Home, Eye, Loader, Clock, Settings } from 'lucide-react-native';

import DashboardScreen from './src/screens/DashboardScreen';
import FabricAnalysisScreen from './src/screens/FabricAnalysisScreen';
import WashProgressScreen from './src/screens/WashProgressScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: 'white',
              borderTopWidth: 0,
              elevation: 8,
              shadowOpacity: 0.08,
              shadowRadius: 12,
              height: 65,
              paddingBottom: 10,
              paddingTop: 6,
            },
            tabBarActiveTintColor: '#2A7FFF',
            tabBarInactiveTintColor: '#94A3B8',
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '600',
            },
          }}
        >
          <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{
              tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
              tabBarLabel: 'Dashboard',
            }}
          />
          <Tab.Screen
            name="FabricAnalysis"
            component={FabricAnalysisScreen}
            options={{
              tabBarIcon: ({ color, size }) => <Eye color={color} size={size} />,
              tabBarLabel: 'Fabrics',
            }}
          />
          <Tab.Screen
            name="WashProgress"
            component={WashProgressScreen}
            options={{
              tabBarIcon: ({ color, size }) => <Loader color={color} size={size} />,
              tabBarLabel: 'Progress',
            }}
          />
          <Tab.Screen
            name="History"
            component={HistoryScreen}
            options={{
              tabBarIcon: ({ color, size }) => <Clock color={color} size={size} />,
              tabBarLabel: 'History',
            }}
          />
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
              tabBarLabel: 'Settings',
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
