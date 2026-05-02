import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { AlertCircle, Info, CheckCircle } from 'lucide-react-native';
import { fetchAlerts } from '../api';

const MOCK_ALERTS = [
  { id: 'a1', level: 'Important', type: 'Elevated Resting Rate', description: 'Your resting HR has been 15% higher than baseline for 2 days.', timestamp: 'Yesterday, 6:00 PM' },
  { id: 'a2', level: 'Info', type: 'Device Battery Low', description: 'Your monitoring ring is at 15%. Please charge soon.', timestamp: 'Today, 10:00 AM' }
];

const AlertCard = ({ alert, index }: { alert: any; index: number }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(16)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 450, delay: index * 120, useNativeDriver: true }),
      Animated.timing(slideY, { toValue: 0, duration: 450, delay: index * 120, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  }, []);

  const isImportant = alert.level === 'Important';
  const handlePressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ opacity, transform: [{ translateY: slideY }, { scale }] }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.alertCard, isImportant && styles.alertCardImportant]}
      >
        <View style={styles.alertIconWrap}>
          {isImportant
            ? <AlertCircle size={20} color={theme.colors.white} />
            : <Info size={20} color={theme.colors.gray600} />
          }
        </View>
        <View style={styles.alertBody}>
          <Text style={[styles.alertType, isImportant && styles.alertTypeImportant]}>{alert.type}</Text>
          <Text style={styles.alertDesc}>{alert.description}</Text>
          <Text style={styles.alertTimestamp}>{alert.timestamp}</Text>
          {isImportant && (
            <View style={styles.alertActions}>
              <TouchableOpacity style={styles.alertActionBtn}>
                <Text style={styles.alertActionText}>View AI Analysis</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.alertResolveBtn}>
                <CheckCircle size={14} color={theme.colors.gray500} />
                <Text style={styles.alertResolveTxt}>Resolve</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function AlertsScreen() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const headerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchAlerts()
      .then(setData)
      .catch(() => setData(MOCK_ALERTS))
      .finally(() => {
        setLoading(false);
        Animated.timing(headerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      });
  }, []);

  const importantAlerts = data.filter(a => a.level === 'Important');
  const infoAlerts = data.filter(a => a.level === 'Info');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <Text style={styles.headerTitle}>Alerts</Text>
        <Text style={styles.headerSub}>Priority · Calm</Text>
        <View style={styles.statsRow}>
          <View style={styles.statChip}>
            <Text style={styles.statNum}>{importantAlerts.length}</Text>
            <Text style={styles.statLabel}>Critical</Text>
          </View>
          <View style={styles.statChip}>
            <Text style={styles.statNum}>{infoAlerts.length}</Text>
            <Text style={styles.statLabel}>Info</Text>
          </View>
          <View style={styles.statChip}>
            <Text style={styles.statNum}>0</Text>
            <Text style={styles.statLabel}>Resolved</Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {data.length === 0 && (
          <View style={styles.emptyState}>
            <CheckCircle size={32} color={theme.colors.gray300} />
            <Text style={styles.emptyText}>No active alerts — you're all clear!</Text>
          </View>
        )}

        {importantAlerts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>⚠ IMPORTANT</Text>
            {importantAlerts.map((a, i) => <AlertCard key={a.id} alert={a} index={i} />)}
          </View>
        )}

        {infoAlerts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>ℹ INFO</Text>
            {infoAlerts.map((a, i) => <AlertCard key={a.id} alert={a} index={importantAlerts.length + i} />)}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20,
    borderBottomWidth: 1, borderBottomColor: theme.colors.border,
  },
  headerTitle: { ...theme.typography.h1, color: theme.colors.text },
  headerSub: { ...theme.typography.caption, color: theme.colors.gray500, marginTop: 2, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statChip: {
    flex: 1, backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md, padding: 14,
    alignItems: 'center', ...theme.shadows.sm,
  },
  statNum: { ...theme.typography.h2, color: theme.colors.text },
  statLabel: { ...theme.typography.label, color: theme.colors.gray500, marginTop: 2, letterSpacing: 0.5 },
  scrollContent: { padding: 20 },
  section: { marginBottom: 24 },
  sectionLabel: { ...theme.typography.label, color: theme.colors.gray400, letterSpacing: 1.5, marginBottom: 12 },
  alertCard: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  alertCardImportant: {
    backgroundColor: theme.colors.cardDark,
    borderColor: 'transparent',
  },
  alertIconWrap: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  alertBody: { flex: 1 },
  alertType: { ...theme.typography.h4, color: theme.colors.text, marginBottom: 4 },
  alertTypeImportant: { color: theme.colors.white },
  alertDesc: { ...theme.typography.body, color: theme.colors.textSecondary, marginBottom: 6, lineHeight: 21 },
  alertTimestamp: { ...theme.typography.small, color: theme.colors.gray400, marginBottom: 12 },
  alertActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  alertActionBtn: {
    backgroundColor: theme.colors.white, paddingHorizontal: 14,
    paddingVertical: 8, borderRadius: theme.borderRadius.full,
  },
  alertActionText: { ...theme.typography.captionMedium, color: theme.colors.black },
  alertResolveBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  alertResolveTxt: { ...theme.typography.caption, color: theme.colors.gray400 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { ...theme.typography.body, color: theme.colors.gray400, textAlign: 'center' },
});
