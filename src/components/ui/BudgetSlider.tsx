import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { formatINR } from '@/utils/format';

interface BudgetSliderProps {
  minRent: number;
  maxRent: number;
  onChange: (min: number, max: number) => void;
}

const PRESETS = [
  { label: 'Any', min: 0, max: 100000 },
  { label: 'Under ₹12k', min: 0, max: 12000 },
  { label: '₹10k – ₹20k', min: 10000, max: 20000 },
  { label: '₹20k – ₹35k', min: 20000, max: 35000 },
  { label: '₹35k+', min: 35000, max: 100000 },
];

export function BudgetSlider({ minRent, maxRent, onChange }: BudgetSliderProps) {
  const stepMin = (delta: number) => {
    const next = Math.max(0, Math.min(maxRent - 2000, minRent + delta));
    onChange(next, maxRent);
  };
  const stepMax = (delta: number) => {
    const next = Math.min(100000, Math.max(minRent + 2000, maxRent + delta));
    onChange(minRent, next);
  };

  const leftPct = (minRent / 100000) * 100;
  const widthPct = ((maxRent - minRent) / 100000) * 100;

  return (
    <View style={styles.wrap}>
      <View style={styles.presets}>
        {PRESETS.map((p) => {
          const active = minRent === p.min && maxRent === p.max;
          return (
            <Pressable
              key={p.label}
              onPress={() => onChange(p.min, p.max)}
              style={[styles.preset, active && styles.presetActive]}>
              <Text style={[styles.presetText, active && styles.presetTextActive]}>{p.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            { left: `${leftPct}%`, width: `${Math.max(4, widthPct)}%` },
          ]}
        />
      </View>

      <View style={styles.controlsRow}>
        <View style={styles.controlCard}>
          <Text style={styles.ctrlLabel}>Minimum Rent</Text>
          <Text style={styles.ctrlValue}>{formatINR(minRent)}</Text>
          <View style={styles.stepRow}>
            <Pressable onPress={() => stepMin(-2000)} style={styles.stepBtn}>
              <Ionicons name="remove" size={16} color={Colors.primary} />
            </Pressable>
            <Pressable onPress={() => stepMin(2000)} style={styles.stepBtn}>
              <Ionicons name="add" size={16} color={Colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.controlCard}>
          <Text style={styles.ctrlLabel}>Maximum Rent</Text>
          <Text style={styles.ctrlValue}>
            {maxRent >= 100000 ? '₹1,00,000+' : formatINR(maxRent)}
          </Text>
          <View style={styles.stepRow}>
            <Pressable onPress={() => stepMax(-5000)} style={styles.stepBtn}>
              <Ionicons name="remove" size={16} color={Colors.primary} />
            </Pressable>
            <Pressable onPress={() => stepMax(5000)} style={styles.stepBtn}>
              <Ionicons name="add" size={16} color={Colors.primary} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.md,
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  preset: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  presetActive: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  presetText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  presetTextActive: {
    color: Colors.primary,
    fontFamily: Typography.bodySemiBold,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.surfaceAlt,
    overflow: 'hidden',
    position: 'relative',
  },
  barFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  controlCard: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 4,
  },
  ctrlLabel: {
    fontFamily: Typography.bodyRegular,
    fontSize: 11.5,
    color: Colors.textSecondary,
  },
  ctrlValue: {
    fontFamily: Typography.headingBold,
    fontSize: 15,
    color: Colors.primaryDark,
  },
  stepRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  stepBtn: {
    width: 34,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
