import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/context/AppContext';
import { Colors, Typography } from '@/theme/tokens';

export default function TenantTabsLayout() {
  const { currentUser, isHydrated, state } = useApp();

  if (!isHydrated) return null;
  if (!currentUser) return <Redirect href="/role-select" />;
  if (currentUser.role !== 'tenant') return <Redirect href="/(owner)/dashboard" />;

  const savedCount = state.wishlist.filter((w) => w.tenantId === currentUser.id).length;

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
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={typeof color === 'string' ? color : Colors.textSecondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'search' : 'search-outline'} size={22} color={typeof color === 'string' ? color : Colors.textSecondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color, focused }) => (
            <View>
              <Ionicons name={focused ? 'heart' : 'heart-outline'} size={22} color={typeof color === 'string' ? color : Colors.textSecondary} />
              {savedCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{savedCount > 9 ? '9+' : savedCount}</Text>
                </View>
              ) : null}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="enquiries"
        options={{
          title: 'Enquiries',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'chatbox-ellipses' : 'chatbox-ellipses-outline'} size={22} color={typeof color === 'string' ? color : Colors.textSecondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={typeof color === 'string' ? color : Colors.textSecondary} />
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
  badge: {
    position: 'absolute',
    top: -4,
    right: -7,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: Typography.bodyBold,
    fontSize: 9.5,
    color: Colors.white,
  },
});
