import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTextInput, PrimaryButton, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const FAQS = [
  {
    q: 'How do I schedule a house visit on HOUSEE?',
    a: 'Open any property listing, tap "Schedule Visit", select an available date and time slot, and send your request. The owner receives an immediate notification to confirm or reschedule.',
  },
  {
    q: 'How do I list my property as an owner?',
    a: 'Sign in with a Property Owner account, tap the "+" Add tab, and follow the 6-step wizard to add property details, location, rent, amenities, photos, and rules. You can save as draft or publish instantly.',
  },
  {
    q: 'Is my data saved if I close the app?',
    a: 'Yes. This prototype stores your session, role, saved properties, new listings, enquiries, visits, and chat messages locally using AsyncStorage.',
  },
  {
    q: 'Are OTP, payments, and maps live?',
    a: 'No — SMS OTP (use demo code 123456), map previews, payment gateways, and landlord ID verification are clearly simulated locally for this prototype and require backend API keys for production.',
  },
];

export default function HelpSupportScreen() {
  const { showToast } = useApp();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [issue, setIssue] = useState('');

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Help & Support" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <View style={styles.faqCard}>
          {FAQS.map((item, idx) => {
            const expanded = openIdx === idx;
            return (
              <Pressable
                key={item.q}
                onPress={() => setOpenIdx(expanded ? null : idx)}
                style={[styles.faqRow, idx < FAQS.length - 1 && styles.faqBorder]}>
                <View style={styles.qRow}>
                  <Text style={styles.qText}>{item.q}</Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={Colors.primary}
                  />
                </View>
                {expanded ? <Text style={styles.aText}>{item.a}</Text> : null}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Report a Problem</Text>
        <View style={styles.reportCard}>
          <AppTextInput
            label="Describe your issue"
            placeholder="Tell us what went wrong or suggest an improvement..."
            value={issue}
            onChangeText={setIssue}
            multiline
          />
          <PrimaryButton
            title="Submit Support Request"
            onPress={() => {
              if (!issue.trim()) {
                showToast('Please enter a short description first.', 'warning');
                return;
              }
              setIssue('');
              showToast('Support ticket recorded locally. Thank you!', 'success');
            }}
          />
        </View>

        <View style={styles.contactCard}>
          <Text style={styles.contactTitle}>Contact HOUSEE Support</Text>
          <Text style={styles.contactLine}>Email: support@housee.in (Demo)</Text>
          <Text style={styles.contactLine}>Hours: Mon – Sat, 9:00 AM – 7:00 PM IST</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.huge, gap: Spacing.md },
  sectionTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 17,
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
  },
  faqCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  faqRow: { padding: Spacing.lg },
  faqBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  qRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  qText: { flex: 1, fontFamily: Typography.bodySemiBold, fontSize: 14, color: Colors.textPrimary },
  aText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  reportCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  contactCard: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    gap: 4,
  },
  contactTitle: { fontFamily: Typography.headingBold, fontSize: 14.5, color: Colors.primaryDark },
  contactLine: { fontFamily: Typography.bodyMedium, fontSize: 13, color: Colors.primary },
});
