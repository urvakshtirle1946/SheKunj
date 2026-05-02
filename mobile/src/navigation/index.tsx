import React, { useRef, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, TouchableOpacity, Animated, StyleSheet, Platform } from 'react-native';
import { Activity, Clock, AlertCircle, MapPin, MessageSquare } from 'lucide-react-native';

import TodayScreen from '../screens/TodayScreen';
import TimelineScreen from '../screens/TimelineScreen';
import AlertsScreen from '../screens/AlertsScreen';
import HospitalsScreen from '../screens/HospitalsScreen';
import AssistantScreen from '../screens/AssistantScreen';
import { theme } from '../theme/theme';

const Tab = createBottomTabNavigator();

// Animated tab bar icon wrapper
const AnimatedTabIcon = ({ Icon, focused, color }: { Icon: any; focused: boolean; color: string }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: focused ? 1.15 : 1,
        useNativeDriver: true,
        tension: 120,
        friction: 8,
      }),
      Animated.timing(bgOpacity, {
        toValue: focused ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [focused]);

  return (
    <View style={tabStyles.iconWrapper}>
      <Animated.View
        style={[
          tabStyles.iconBg,
          { opacity: bgOpacity, backgroundColor: focused ? theme.colors.black : 'transparent' },
        ]}
      />
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon size={22} color={color} strokeWidth={focused ? 2.5 : 1.8} />
      </Animated.View>
    </View>
  );
};

export default function AppNavigation() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.colors.white,
          tabBarInactiveTintColor: theme.colors.gray500,
          tabBarStyle: tabStyles.tabBar,
          tabBarLabelStyle: tabStyles.tabLabel,
          tabBarItemStyle: tabStyles.tabItem,
          tabBarBackground: () => (
            <View style={tabStyles.tabBackground} />
          ),
        }}
      >
        <Tab.Screen
          name="Today"
          component={TodayScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <AnimatedTabIcon Icon={Activity} focused={focused} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Timeline"
          component={TimelineScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <AnimatedTabIcon Icon={Clock} focused={focused} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Alerts"
          component={AlertsScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <AnimatedTabIcon Icon={AlertCircle} focused={focused} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Hospitals"
          component={HospitalsScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <AnimatedTabIcon Icon={MapPin} focused={focused} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Assistant"
          component={AssistantScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <AnimatedTabIcon Icon={MessageSquare} focused={focused} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const tabStyles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    borderRadius: theme.borderRadius.xxl,
    backgroundColor: theme.colors.cardDark,
    borderTopWidth: 0,
    height: 70,
    paddingBottom: 10,
    paddingTop: 10,
    ...theme.shadows.lg,
  },
  tabBackground: {
    flex: 1,
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.xxl,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  tabItem: {
    paddingTop: 4,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    position: 'relative',
  },
  iconBg: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
  },
});
