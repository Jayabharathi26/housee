import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppTextInput,
  FilterChip,
  FormStepper,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { GALLERY_SAMPLE_KEYS, resolveImageSource } from '@/data/images';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import {
  ALL_AMENITIES,
  FurnishingStatus,
  INDIAN_CITIES,
  PreferredTenantType,
  PROPERTY_TYPES,
  Property,
  PropertyType,
} from '@/types/models';
import { formatBHK, formatINR } from '@/utils/format';

interface PropertyWizardProps {
  existing?: Property;
  isEdit?: boolean;
}

const STEP_LABELS = [
  'Basic Details',
  'Location',
  'Rental Info',
  'Amenities',
  'Property Photos',
  'Description & Rules',
];

export function PropertyWizard({ existing, isEdit = false }: PropertyWizardProps) {
  const { createProperty, updateProperty, showToast } = useApp();

  const [step, setStep] = useState(1); // 1..6, 7 = preview, 8 = success
  const [createdId, setCreatedId] = useState<string | null>(existing?.id ?? null);

  // Step 1
  const [title, setTitle] = useState(existing?.title ?? '');
  const [propertyType, setPropertyType] = useState<PropertyType>(existing?.propertyType ?? 'Apartment');
  const [bhk, setBhk] = useState<number>(existing?.bhk ?? 2);
  const [bathrooms, setBathrooms] = useState(String(existing?.bathrooms ?? 2));
  const [area, setArea] = useState(String(existing?.area ?? ''));
  const [floor, setFloor] = useState(String(existing?.floor ?? '2'));
  const [totalFloors, setTotalFloors] = useState(String(existing?.totalFloors ?? '4'));

  // Step 2
  const [country, setCountry] = useState(existing?.country ?? 'India');
  const [stateName, setStateName] = useState(existing?.state ?? 'Tamil Nadu');
  const [city, setCity] = useState(existing?.city ?? 'Chennai');
  const [locality, setLocality] = useState(existing?.locality ?? '');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [pincode, setPincode] = useState(existing?.pincode ?? '');
  const [landmark, setLandmark] = useState(existing?.landmark ?? '');

  // Step 3
  const [rent, setRent] = useState(existing ? String(existing.rent) : '');
  const [deposit, setDeposit] = useState(existing ? String(existing.deposit) : '');
  const [maintenance, setMaintenance] = useState(existing ? String(existing.maintenance) : '0');
  const [availabilityDate, setAvailabilityDate] = useState(
    existing?.availabilityDate ?? new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [minPeriod, setMinPeriod] = useState(String(existing?.minRentalPeriodMonths ?? 11));
  const [preferredTenantType, setPreferredTenantType] = useState<PreferredTenantType>(
    existing?.preferredTenantType ?? 'Family'
  );
  const [furnishing, setFurnishing] = useState<FurnishingStatus>(
    existing?.furnishing ?? 'Semi Furnished'
  );

  // Step 4
  const [amenities, setAmenities] = useState<string[]>(
    existing?.amenities ?? ['Parking', 'Water Supply', 'Security']
  );

  // Step 5
  const [images, setImages] = useState<string[]>(
    existing?.images ?? []
  );
  const [coverImage, setCoverImage] = useState<string>(
    existing?.coverImage ?? ''
  );

  // Step 6
  const [description, setDescription] = useState(existing?.description ?? '');
  const [houseRules, setHouseRules] = useState(existing?.houseRules ?? '');
  const [additionalInfo, setAdditionalInfo] = useState(existing?.additionalInfo ?? '');
  const [contactPref, setContactPref] = useState<'Phone & Chat' | 'Chat Only' | 'Phone Only'>(
    existing?.contactPreference ?? 'Phone & Chat'
  );

  const [error, setError] = useState('');

  const pickFromLibrary = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast('Photo permission denied. You can pick from sample photos below.', 'warning');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.75,
      });
      if (!res.canceled && res.assets.length > 0) {
        const picked = res.assets.map((a) => a.uri);
        const next = [...images, ...picked].slice(0, 8);
        setImages(next);
        if (!coverImage) setCoverImage(next[0]);
      }
    } catch {
      showToast('Gallery unavailable here — add from curated photos below.', 'info');
    }
  };

  const toggleSamplePhoto = (key: string) => {
    if (images.includes(key)) {
      const next = images.filter((i) => i !== key);
      setImages(next);
      if (coverImage === key) setCoverImage(next[0] ?? '');
    } else {
      const next = [...images, key].slice(0, 8);
      setImages(next);
      if (!coverImage) setCoverImage(key);
    }
  };

  const validateCurrentStep = (targetStep = step): boolean => {
    setError('');
    if (targetStep === 1) {
      if (title.trim().length < 4) {
        setError('Please enter a clear property title (at least 4 characters).');
        return false;
      }
      if (!area || Number(area) <= 0) {
        setError('Please enter the built-up area in sq.ft.');
        return false;
      }
    } else if (targetStep === 2) {
      if (!city.trim() || !locality.trim() || !address.trim()) {
        setError('City, locality, and street address are required.');
        return false;
      }
      if (!/^\d{6}$/.test(pincode.trim())) {
        setError('Enter a valid 6-digit Indian pincode.');
        return false;
      }
    } else if (targetStep === 3) {
      if (!rent || Number(rent) <= 0) {
        setError('Enter a valid monthly rent in INR.');
        return false;
      }
      if (!deposit || Number(deposit) < 0) {
        setError('Enter the security deposit amount.');
        return false;
      }
    } else if (targetStep === 5) {
      if (images.length === 0) {
        setError('Please add at least one property photo before continuing.');
        return false;
      }
    } else if (targetStep === 6) {
      if (description.trim().length < 15) {
        setError('Please write a short description (at least 15 characters).');
        return false;
      }
    }
    return true;
  };

  const goNext = () => {
    if (!validateCurrentStep(step)) return;
    setStep((s) => s + 1);
  };

  const saveListing = (status: 'active' | 'draft') => {
    if (status === 'active') {
      for (const s of [1, 2, 3, 5, 6]) {
        if (!validateCurrentStep(s)) {
          setStep(s);
          return;
        }
      }
    }

    const payload = {
      title: title.trim() || 'Untitled Listing',
      description: description.trim() || 'Spacious rental property listed on HOUSEE.',
      houseRules: houseRules.trim(),
      additionalInfo: additionalInfo.trim(),
      contactPreference: contactPref,
      propertyType,
      bhk: propertyType === 'Studio' ? 0 : bhk,
      bathrooms: Math.max(1, Number(bathrooms) || 1),
      area: Math.max(100, Number(area) || 800),
      floor: Math.max(0, Number(floor) || 0),
      totalFloors: Math.max(1, Number(totalFloors) || 1),
      country: country.trim() || 'India',
      state: stateName.trim() || 'Tamil Nadu',
      city: city.trim() || 'Chennai',
      locality: locality.trim() || 'Central',
      address: address.trim() || 'Address on request',
      pincode: pincode.trim() || '600001',
      landmark: landmark.trim(),
      rent: Math.max(1000, Number(rent) || 15000),
      deposit: Math.max(0, Number(deposit) || 50000),
      maintenance: Math.max(0, Number(maintenance) || 0),
      minRentalPeriodMonths: Math.max(1, Number(minPeriod) || 11),
      furnishing,
      amenities,
      images: images.length > 0 ? images : ['chennai-apt'],
      coverImage: coverImage || images[0] || 'chennai-apt',
      availabilityDate,
      availabilityStatus: 'Available Now' as const,
      preferredTenantType,
      gatedCommunity: amenities.includes('Gated Community'),
      petFriendly: amenities.includes('Pet Friendly'),
      familyPreferred: preferredTenantType === 'Family' || preferredTenantType === 'Anyone',
      bachelorFriendly:
        preferredTenantType === 'Bachelors' ||
        preferredTenantType === 'Working Professionals' ||
        preferredTenantType === 'Anyone',
      listingStatus: status,
    };

    if (isEdit && existing) {
      updateProperty(existing.id, payload);
      showToast('Property updated successfully!', 'success');
      router.replace(`/property/${existing.id}`);
      return;
    }

    const created = createProperty(payload);
    if (created) {
      setCreatedId(created.id);
      if (status === 'draft') {
        showToast('Saved as draft in My Properties', 'info');
        router.replace('/(owner)/properties');
      } else {
        setStep(8);
      }
    }
  };

  // Screen 43: Success
  if (step === 8) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.successWrap}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={44} color={Colors.white} />
          </View>
          <Text style={styles.successTitle}>Your Property Is Live!</Text>
          <Text style={styles.successSub}>
            “{title}” has been successfully listed on HOUSEE and is now discoverable by tenants in {city}.
          </Text>
          <View style={{ width: '100%', gap: Spacing.md, marginTop: Spacing.xxl }}>
            <PrimaryButton
              title="View Property"
              size="lg"
              onPress={() => router.replace(`/property/${createdId}`)}
            />
            <SecondaryButton
              title="Go to Dashboard"
              size="lg"
              onPress={() => {
                setStep(1);
                router.replace('/(owner)/dashboard');
              }}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScreenHeader
        title={isEdit ? 'Edit Property' : step === 7 ? 'Preview Listing' : "Let's List Your Property"}
        subtitle={step <= 6 ? STEP_LABELS[step - 1] : 'Review before publishing'}
        showBack={step > 1 || isEdit}
        onBack={() => {
          if (step > 1) setStep((s) => s - 1);
          else router.back();
        }}
      />

      {step <= 6 ? (
        <FormStepper currentStep={step} totalSteps={6} label={STEP_LABELS[step - 1]} />
      ) : null}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {step === 1 && (
            <>
              <AppTextInput
                label="Property Title *"
                placeholder="e.g., Sunlit 2 BHK Apartment near Park"
                value={title}
                onChangeText={setTitle}
              />
              <Text style={styles.label}>Property Type *</Text>
              <View style={styles.chipGrid}>
                {PROPERTY_TYPES.map((pt) => (
                  <FilterChip
                    key={pt}
                    label={pt}
                    selected={propertyType === pt}
                    onPress={() => setPropertyType(pt)}
                  />
                ))}
              </View>
              {propertyType !== 'Studio' ? (
                <>
                  <Text style={styles.label}>BHK Configuration</Text>
                  <View style={styles.chipGrid}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <FilterChip
                        key={n}
                        label={n === 5 ? '5+ BHK' : `${n} BHK`}
                        selected={bhk === n}
                        onPress={() => setBhk(n)}
                      />
                    ))}
                  </View>
                </>
              ) : null}
              <View style={styles.row2}>
                <AppTextInput
                  label="Bathrooms"
                  keyboardType="number-pad"
                  value={bathrooms}
                  onChangeText={setBathrooms}
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="Built-up Area (sq.ft) *"
                  keyboardType="number-pad"
                  placeholder="1150"
                  value={area}
                  onChangeText={setArea}
                  containerStyle={{ flex: 1 }}
                />
              </View>
              <View style={styles.row2}>
                <AppTextInput
                  label="Floor Number"
                  keyboardType="number-pad"
                  value={floor}
                  onChangeText={setFloor}
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="Total Floors"
                  keyboardType="number-pad"
                  value={totalFloors}
                  onChangeText={setTotalFloors}
                  containerStyle={{ flex: 1 }}
                />
              </View>
            </>
          )}

          {step === 2 && (
            <>
              <View style={styles.row2}>
                <AppTextInput
                  label="Country"
                  value={country}
                  onChangeText={setCountry}
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="State *"
                  value={stateName}
                  onChangeText={setStateName}
                  containerStyle={{ flex: 1 }}
                />
              </View>
              <Text style={styles.label}>City *</Text>
              <View style={styles.chipGrid}>
                {INDIAN_CITIES.filter((c) => c !== 'All Cities').map((c) => (
                  <FilterChip
                    key={c}
                    label={c}
                    selected={city === c}
                    onPress={() => setCity(c)}
                  />
                ))}
              </View>
              <AppTextInput
                label="Locality / Area *"
                placeholder="e.g., Adyar, Indiranagar, RS Puram"
                value={locality}
                onChangeText={setLocality}
              />
              <AppTextInput
                label="Street / Building Address *"
                placeholder="Door no, street name, apartment complex"
                value={address}
                onChangeText={setAddress}
                multiline
              />
              <View style={styles.row2}>
                <AppTextInput
                  label="Pincode *"
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="600020"
                  value={pincode}
                  onChangeText={(t) => setPincode(t.replace(/\D/g, ''))}
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="Nearby Landmark"
                  placeholder="Near Metro"
                  value={landmark}
                  onChangeText={setLandmark}
                  containerStyle={{ flex: 1 }}
                />
              </View>
            </>
          )}

          {step === 3 && (
            <>
              <View style={styles.row2}>
                <AppTextInput
                  label="Monthly Rent (₹) *"
                  leftPrefix="₹"
                  keyboardType="number-pad"
                  placeholder="18000"
                  value={rent}
                  onChangeText={(t) => setRent(t.replace(/\D/g, ''))}
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="Security Deposit (₹) *"
                  leftPrefix="₹"
                  keyboardType="number-pad"
                  placeholder="60000"
                  value={deposit}
                  onChangeText={(t) => setDeposit(t.replace(/\D/g, ''))}
                  containerStyle={{ flex: 1 }}
                />
              </View>
              <View style={styles.row2}>
                <AppTextInput
                  label="Maintenance (₹/mo)"
                  leftPrefix="₹"
                  keyboardType="number-pad"
                  value={maintenance}
                  onChangeText={(t) => setMaintenance(t.replace(/\D/g, ''))}
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="Min Rental (Months)"
                  keyboardType="number-pad"
                  value={minPeriod}
                  onChangeText={setMinPeriod}
                  containerStyle={{ flex: 1 }}
                />
              </View>
              <AppTextInput
                label="Availability Date (YYYY-MM-DD)"
                placeholder="2026-12-30"
                value={availabilityDate}
                onChangeText={setAvailabilityDate}
              />
              <Text style={styles.label}>Furnishing Status</Text>
              <View style={styles.chipGrid}>
                {(['Fully Furnished', 'Semi Furnished', 'Unfurnished'] as FurnishingStatus[]).map((fn) => (
                  <FilterChip
                    key={fn}
                    label={fn}
                    selected={furnishing === fn}
                    onPress={() => setFurnishing(fn)}
                  />
                ))}
              </View>
              <Text style={styles.label}>Preferred Tenant Type</Text>
              <View style={styles.chipGrid}>
                {(
                  ['Family', 'Bachelors', 'Working Professionals', 'Students', 'Anyone'] as PreferredTenantType[]
                ).map((pt) => (
                  <FilterChip
                    key={pt}
                    label={pt}
                    selected={preferredTenantType === pt}
                    onPress={() => setPreferredTenantType(pt)}
                  />
                ))}
              </View>
            </>
          )}

          {step === 4 && (
            <>
              <Text style={styles.subLead}>
                Select all amenities available at your property. Selected: {amenities.length}
              </Text>
              <View style={styles.chipGrid}>
                {ALL_AMENITIES.map((am) => {
                  const selected = amenities.includes(am);
                  return (
                    <FilterChip
                      key={am}
                      label={am}
                      selected={selected}
                      icon={selected ? 'checkmark-circle' : 'add-circle-outline'}
                      onPress={() =>
                        setAmenities((prev) =>
                          prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am]
                        )
                      }
                    />
                  );
                })}
              </View>
            </>
          )}

          {step === 5 && (
            <>
              <Text style={styles.subLead}>
                Upload at least 1 photo. Tap a photo thumbnail below to set it as the cover image.
              </Text>
              <SecondaryButton
                title="Upload from Device Gallery"
                icon="images-outline"
                onPress={pickFromLibrary}
                style={{ marginBottom: Spacing.lg }}
              />

              {images.length > 0 ? (
                <View style={styles.selectedPhotosWrap}>
                  <Text style={styles.label}>Selected Photos ({images.length}/8)</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                    {images.map((img) => {
                      const isCover = coverImage === img;
                      return (
                        <Pressable
                          key={img}
                          onPress={() => setCoverImage(img)}
                          style={[styles.photoCard, isCover && styles.photoCardCover]}>
                          <Image source={resolveImageSource(img)} style={styles.photoImg} />
                          <Pressable
                            onPress={() => toggleSamplePhoto(img)}
                            style={styles.removePhoto}>
                            <Ionicons name="close" size={14} color={Colors.white} />
                          </Pressable>
                          {isCover ? (
                            <View style={styles.coverTag}>
                              <Text style={styles.coverTagText}>Cover</Text>
                            </View>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              <Text style={styles.label}>Or Quick-Pick Sample Photos (Prototype)</Text>
              <View style={styles.sampleGrid}>
                {GALLERY_SAMPLE_KEYS.slice(0, 8).map((key) => {
                  const selected = images.includes(key);
                  return (
                    <Pressable
                      key={key}
                      onPress={() => toggleSamplePhoto(key)}
                      style={[styles.sampleTile, selected && styles.sampleTileActive]}>
                      <Image source={resolveImageSource(key)} style={styles.sampleImg} />
                      {selected ? (
                        <View style={styles.sampleCheck}>
                          <Ionicons name="checkmark" size={14} color={Colors.white} />
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          {step === 6 && (
            <>
              <AppTextInput
                label="Property Description *"
                placeholder="Highlight sunlight, ventilation, nearby transit, schools, and community vibe..."
                value={description}
                onChangeText={setDescription}
                multiline
                style={{ minHeight: 110 }}
              />
              <AppTextInput
                label="House Rules"
                placeholder="e.g., No smoking indoors. Pets allowed with prior notice."
                value={houseRules}
                onChangeText={setHouseRules}
                multiline
              />
              <AppTextInput
                label="Additional Information"
                placeholder="Parking slot, water timing, inverter capacity, etc."
                value={additionalInfo}
                onChangeText={setAdditionalInfo}
                multiline
              />
              <Text style={styles.label}>Contact Preference</Text>
              <View style={styles.chipGrid}>
                {(['Phone & Chat', 'Chat Only', 'Phone Only'] as const).map((cp) => (
                  <FilterChip
                    key={cp}
                    label={cp}
                    selected={contactPref === cp}
                    onPress={() => setContactPref(cp)}
                  />
                ))}
              </View>
            </>
          )}

          {/* Screen 42: Preview Listing */}
          {step === 7 && (
            <View style={styles.previewCard}>
              <Image
                source={resolveImageSource(coverImage || images[0] || 'chennai-apt')}
                style={styles.previewImg}
                resizeMode="cover"
              />
              <View style={styles.previewBody}>
                <View style={styles.rowBetween}>
                  <StatusBadge label={propertyType} tone="primary" small />
                  <StatusBadge label={furnishing} tone="accent" small />
                </View>
                <Text style={styles.previewTitle}>{title}</Text>
                <Text style={styles.previewLoc}>
                  {locality}, {city} – {pincode}
                </Text>
                <Text style={styles.previewRent}>
                  {formatINR(Number(rent) || 0)}/mo{' '}
                  <Text style={styles.previewDeposit}>
                    • Deposit {formatINR(Number(deposit) || 0)}
                  </Text>
                </Text>
                <Text style={styles.previewMeta}>
                  {formatBHK(bhk, propertyType)} • {bathrooms} Bath • {area} sq.ft • Floor {floor}/{totalFloors}
                </Text>
                <Text style={styles.previewDesc}>{description}</Text>
                <Text style={styles.previewAmen}>
                  Amenities: {amenities.join(', ') || 'None selected'}
                </Text>
              </View>
            </View>
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.footerBar}>
          {step <= 5 ? (
            <View style={styles.footerRow}>
              {step > 1 ? (
                <SecondaryButton title="Back" onPress={() => setStep((s) => s - 1)} style={{ flex: 0.35 }} />
              ) : null}
              <PrimaryButton title="Save & Continue" onPress={goNext} style={{ flex: 1 }} />
            </View>
          ) : step === 6 ? (
            <View style={styles.footerRow}>
              <SecondaryButton title="Back" onPress={() => setStep(5)} style={{ flex: 0.35 }} />
              <PrimaryButton title="Preview Listing" onPress={goNext} style={{ flex: 1 }} />
            </View>
          ) : (
            <View style={{ gap: Spacing.sm }}>
              <PrimaryButton
                title={isEdit ? 'Save Changes' : 'Publish Property'}
                icon="checkmark-circle-outline"
                onPress={() => saveListing('active')}
              />
              <View style={styles.footerRow}>
                <SecondaryButton
                  title="Edit Information"
                  size="sm"
                  onPress={() => setStep(1)}
                  style={{ flex: 1 }}
                />
                {!isEdit ? (
                  <SecondaryButton
                    title="Save as Draft"
                    size="sm"
                    onPress={() => saveListing('draft')}
                    style={{ flex: 1 }}
                  />
                ) : null}
              </View>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  label: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13.5,
    color: Colors.textPrimary,
    marginBottom: 8,
    marginTop: Spacing.sm,
  },
  subLead: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  row2: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedPhotosWrap: {
    marginBottom: Spacing.lg,
  },
  photoCard: {
    width: 112,
    height: 84,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  photoCardCover: {
    borderColor: Colors.primary,
  },
  photoImg: { width: '100%', height: '100%' },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(16,26,23,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverTag: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  coverTagText: {
    fontFamily: Typography.bodyBold,
    fontSize: 10,
    color: Colors.white,
  },
  sampleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  sampleTile: {
    width: '23%',
    aspectRatio: 1.2,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  sampleTileActive: {
    borderColor: Colors.primary,
  },
  sampleImg: { width: '100%', height: '100%' },
  sampleCheck: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  previewImg: { width: '100%', height: 210 },
  previewBody: { padding: Spacing.lg, gap: 6 },
  previewTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 19,
    color: Colors.textPrimary,
    marginTop: 4,
  },
  previewLoc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13.5,
    color: Colors.textSecondary,
  },
  previewRent: {
    fontFamily: Typography.headingBold,
    fontSize: 20,
    color: Colors.primary,
    marginTop: 4,
  },
  previewDeposit: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  previewMeta: {
    fontFamily: Typography.bodyMedium,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  previewDesc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  previewAmen: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.primary,
    marginTop: 4,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.errorSoft,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.md,
  },
  errorText: {
    flex: 1,
    fontFamily: Typography.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  footerBar: {
    padding: Spacing.lg,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  successWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  successCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: Colors.successSoft,
    marginBottom: Spacing.xl,
  },
  successTitle: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 27,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  successSub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
