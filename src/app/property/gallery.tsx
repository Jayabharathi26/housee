import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/context/AppContext';
import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const W = Math.min(Dimensions.get('window').width, 440);

export default function FullScreenGallery() {
  const { id, index } = useLocalSearchParams<{ id: string; index?: string }>();
  const { state } = useApp();
  const property = state.properties.find((p) => p.id === id);
  const images = property?.images.length ? property.images : property ? [property.coverImage] : [];
  const [active, setActive] = useState(Number(index) || 0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActive(Math.round(e.nativeEvent.contentOffset.x / W));
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.top}>
        <Text style={styles.counter}>
          {active + 1} / {images.length}
        </Text>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={Colors.white} />
        </Pressable>
      </SafeAreaView>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentOffset={{ x: (Number(index) || 0) * W, y: 0 }}
        contentContainerStyle={{ alignItems: 'center' }}>
        {images.map((img, i) => (
          <View key={`${img}_${i}`} style={{ width: W, height: '100%', justifyContent: 'center' }}>
            <Image
              source={resolveImageSource(img)}
              style={{ width: W, height: 340 }}
              resizeMode="contain"
            />
          </View>
        ))}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.bottom}>
        <Text style={styles.caption}>{property?.title}</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A1210' },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  counter: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 15,
    color: Colors.white,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  caption: {
    fontFamily: Typography.bodyMedium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
});
