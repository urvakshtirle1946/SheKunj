import { Platform, Alert, Linking, InteractionManager } from 'react-native';

// Static import - dynamic import() is unreliable in RN bundled apps
// We guard every call with try/catch instead
import {
  initialize,
  requestPermission,
  readRecords,
  getSdkStatus,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

// Fallback mock data used when Health Connect is unavailable
export const MOCK_HEART_RECORDS = [
  { startTime: new Date().toISOString(), beatsPerMinute: 72 },
  { startTime: new Date(Date.now() - 3_600_000).toISOString(), beatsPerMinute: 78 },
  { startTime: new Date(Date.now() - 7_200_000).toISOString(), beatsPerMinute: 65 },
];

/**
 * Step 1 — Check & initialise Health Connect.
 * Returns true only when the SDK is available and initialized.
 */
export const initHealthConnect = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return false;

  // Wait for any ongoing UI interactions (e.g., button press animation)
  await new Promise(resolve => InteractionManager.runAfterInteractions(resolve));

  // DETECT EXPO GO: Native modules like getSdkStatus will be undefined or throw
  if (!(global as any).nativeCallSyncHook) {
    console.log('[HealthService] Detected Expo Go. Using simulated health data.');
    return true; // Pretend it's initialized so we can use mock data
  }

  try {
    let status: number;
    try {
      status = await getSdkStatus();
    } catch (e) {
      console.warn('[HealthService] getSdkStatus threw:', e);
      // If getSdkStatus itself crashes, HC is definitely not available
      Alert.alert(
        'Health Connect Not Found',
        'Please install Health Connect from the Play Store to use this feature.',
        [
          {
            text: 'Install',
            onPress: () =>
              Linking.openURL(
                'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata',
              ),
          },
          { text: 'Cancel', style: 'cancel' },
        ],
      );
      return false;
    }

    console.log('[HealthService] SDK status:', status);

    if (status === SdkAvailabilityStatus.SDK_AVAILABLE) {
      try {
        await initialize();
        console.log('[HealthService] initialized ✓');
        return true;
      } catch (e) {
        console.warn('[HealthService] initialize() threw:', e);
        return false;
      }
    }

    if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
      Alert.alert(
        'Update Required',
        'Please update Health Connect from the Play Store.',
        [
          {
            text: 'Update',
            onPress: () =>
              Linking.openURL(
                'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata',
              ),
          },
          { text: 'Cancel', style: 'cancel' },
        ],
      );
      return false;
    }

    // SDK_UNAVAILABLE
    Alert.alert(
      'Health Connect Required',
      'Please install the Health Connect app from the Play Store.',
      [
        {
          text: 'Install',
          onPress: () =>
            Linking.openURL(
              'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata',
            ),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
    return false;
  } catch (e) {
    console.error('[HealthService] Unexpected error in initHealthConnect:', e);
    return false;
  }
};

/**
 * Step 2 — Request READ permission for HeartRate.
 * Returns true if at least one permission was granted.
 */
export const requestHealthPermissions = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true;

  // Expo Go check
  if (!(global as any).nativeCallSyncHook) return true;

  try {
    const granted = await requestPermission([
      { accessType: 'read', recordType: 'HeartRate' },
    ]);
    console.log('[HealthService] permissions granted:', granted);
    return Array.isArray(granted) && granted.length > 0;
  } catch (e) {
    console.warn('[HealthService] requestPermission threw:', e);
    return false;
  }
};

/**
 * Step 3 — Read the last 24 h of heart-rate records.
 * Falls back to mock data on any error.
 */
export const fetchHeartRateData = async () => {
  if (Platform.OS !== 'android') return MOCK_HEART_RECORDS;

  // Expo Go check
  if (!(global as any).nativeCallSyncHook) return MOCK_HEART_RECORDS;

  try {
    const now = new Date();
    const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1_000).toISOString();
    const endTime = now.toISOString();

    const result = await readRecords('HeartRate', {
      timeRangeFilter: { operator: 'between', startTime, endTime },
    });

    const records = result?.records ?? [];
    console.log(`[HealthService] fetched ${records.length} records`);
    return records.length > 0 ? records : MOCK_HEART_RECORDS;
  } catch (e) {
    console.warn('[HealthService] readRecords threw:', e);
    return MOCK_HEART_RECORDS;
  }
};
