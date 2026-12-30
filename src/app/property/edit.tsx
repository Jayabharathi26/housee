import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { PropertyWizard } from '@/components/PropertyWizard';
import { useApp } from '@/context/AppContext';

export default function EditPropertyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useApp();
  const property = state.properties.find((p) => p.id === id);

  return <PropertyWizard existing={property} isEdit />;
}
