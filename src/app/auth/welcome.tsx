import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo, PrimaryButton, SecondaryButton, StatusBadge } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function AuthWelcomeScreen() {
  const { state, loginWithEmail, signInWithGoogle, showToast, cloudInfo } = useApp();
  const role = state.selectedRole ?? 'tenant';
  const isOwner = role === 'owner';
  const [googleBusy, setGoogleBusy] = useState(false);
  const [browserAuthUrl, setBrowserAuthUrl] = useState<string | null>(null);
  const [authMsg, setAuthMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setGoogleBusy(true);
    setAuthMsg('');
    setBrowserAuthUrl(null);
    const res = await signInWithGoogle(role);
    setGoogleBusy(false);
    if (res.ok && res.user) {
      showToast(`Connected to Cloud as ${res.user.fullName}`, 'success');
      router.replace(res.user.role === 'owner' ? '/(owner)/dashboard' : '/(tenant)/home');
      return;
    }
    if (res.needsBrowserPopup && res.standaloneUrl) {
      setBrowserAuthUrl(res.standaloneUrl);
    }
    setAuthMsg(res.error ?? 'Could not sign in with Google.');
  };

  const handleQuickDemo = () => {
    const email = isOwner ? 'owner@housee.in' : 'tenant@housee.in';
    const res = loginWithEmail(email, 'password123', role);
    if (res.ok) {
      showToast(`Signed in as Demo ${isOwner ? 'Owner' : 'Tenant'}`, 'success');
      router.replace(isOwner ? '/(owner)/dashboard' : '/(tenant)/home');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.replace('/role-select')} style={styles.changeRole}>
          <Ionicons name="swap-horizontal-outline" size={16} color={Colors.primary} />
          <Text style={styles.changeRoleText}>Switch Role</Text>
        </Pressable>

        <View style={styles.hero}>
          <BrandLogo size="md" />
          <StatusBadge
            label={isOwner ? 'Property Owner Account' : 'Tenant Account'}
            tone={isOwner ? 'accent' : 'primary'}
            style={{ marginTop: Spacing.md }}
          />
          <Text style={styles.heading}>Welcome to HOUSEE</Text>
          <Text style={styles.desc}>
            {isOwner
              ? 'Manage your rental listings, respond to tenant enquiries, and confirm property visits effortlessly.'
              : 'Your journey to a better rental experience starts here. Discover curated homes with transparent pricing.'}
          </Text>
        </View>

        <View style={styles.buttons}>
          {Platform.OS === 'web' ? (
            <PrimaryButton
              title={googleBusy ? 'Connecting...' : 'Continue with Google (Live Cloud)'}
              icon="logo-google"
              size="lg"
              loading={googleBusy}
              onPress={handleGoogleSignIn}
            />
          ) : null}
          {authMsg ? (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>{authMsg}</Text>
              {browserAuthUrl ? (
                <Pressable
                  onPress={() => Linking.openURL(browserAuthUrl)}
                  style={styles.browserLinkBtn}>
                  <Text style={styles.browserLinkText}>Open in Browser to Sign In</Text>
                  <Ionicons name="open-outline" size={15} color={Colors.primary} />
                </Pressable>
              ) : null}
            </View>
          ) : null}
          <SecondaryButton
            title="Continue with Phone Number"
            icon="call-outline"
            size="lg"
            onPress={() => router.push('/auth/phone')}
          />
          <SecondaryButton
            title="Continue with Email"
            icon="mail-outline"
            size="lg"
            onPress={() => router.push('/auth/login')}
          />
          <Pressable
            onPress={() => router.push('/auth/register')}
            style={styles.createLink}>
            <Text style={styles.createText}>
              New to HOUSEE? <Text style={styles.createBold}>Create Account</Text>
            </Text>
          </Pressable>
        </View>

        {/* Cloud & Local Demo Info Card */}
        <View style={styles.demoCard}>
          <View style={styles.demoHeader}>
            <Ionicons name="cloud-done-outline" size={18} color={Colors.success} />
            <Text style={styles.demoTitle}>Firebase Cloud Connected ({cloudInfo.databaseId})</Text>
          </View>
          <Text style={styles.demoDesc}>
            Web Google Sign-In syncs live with Firestore (`{cloudInfo.projectId}`). Or test offline anytime with pre-seeded Indian properties below:
          </Text>
          <Text style={styles.demoCred}>
            Email: {isOwner ? 'owner@housee.in' : 'tenant@housee.in'}  •  Password: password123
          </Text>
          <Pressable onPress={handleQuickDemo} style={styles.demoBtn}>
            <Text style={styles.demoBtnText}>
              Sign In as Demo {isOwner ? 'Owner (Arvind)' : 'Tenant (Karthik)'}
            </Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flexGrow: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  changeRole: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    marginBottom: Spacing.xl,
  },
  changeRoleText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12.5,
    color: Colors.primary,
  },
  hero: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  heading: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 27,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    textAlign: 'center',
  },
  desc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
    maxWidth: 320,
  },
  buttons: {
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  infoBox: {
    backgroundColor: Colors.infoSoft,
    padding: Spacing.md,
    borderRadius: Radius.md,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(84,132,184,0.22)',
  },
  infoText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.textPrimary,
  },
  browserLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
  },
  browserLinkText: {
    fontFamily: Typography.bodyBold,
    fontSize: 13,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  createLink: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  createText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  createBold: {
    fontFamily: Typography.bodyBold,
    color: Colors.primary,
  },
  demoCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accent,
    padding: Spacing.lg,
    gap: Spacing.xs + 2,
    ...Shadows.soft,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  demoTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 13.5,
    color: Colors.primaryDark,
  },
  demoDesc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  demoCred: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceAlt,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: 2,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentSoft,
  },
  demoBtnText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13.5,
    color: Colors.primaryDark,
  },
});
