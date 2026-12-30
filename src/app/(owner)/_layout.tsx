import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useApp } from '@/context/AppContext';
import { Colors, Typography } from '@/theme/tokens';

export default function OwnerTabsLayout() {
  const { currentUser, isHydrated } = useApp();

  if (!isHydrated) return null;
  if (!currentUser) return <Redirect href="/role-select" />;
  if (currentUser.role !== 'owner') return <Redirect href="/(tenant)/home" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'grid' : 'grid-outline'} size={21} color={typeof color === 'string' ? color : Colors.textSecondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="properties"
        options={{
          title: 'My Homes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'business' : 'business-outline'} size={21} color={typeof color === 'string' ? color : Colors.textSecondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="add-property"
        options={{
          title: 'Add',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.addBtn, focused && { backgroundColor: Colors.primaryDark }]}>
              <Ionicons name="add" size={22} color={Colors.white} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="enquiries"
        options={{
          title: 'Enquiries',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'mail-open' : 'mail-open-outline'} size={21} color={typeof color === 'string' ? color : Colors.textSecondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={21} color={typeof color === 'string' ? color : Colors.textSecondary} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: 70,
    paddingBottom: 10,
    paddingTop: 8,
  },
  tabLabel: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 11,
    marginTop: 2,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
