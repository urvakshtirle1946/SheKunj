import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Platform, Alert, Easing, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Activity, ChevronRight, Zap, Heart, TrendingUp, RefreshCw } from 'lucide-react-native';
import { theme } from '../theme/theme';
import { fetchToday, syncHealthData } from '../api';
import { initHealthConnect, requestHealthPermissions, fetchHeartRateData } from '../services/HealthService';

const { width } = Dimensions.get('window');
const PEOPLE = ['Me', 'Mom', 'Dad'];

const MOCK_DATA = {
  storyTitle: "Today your heart looks mostly stable, with one mild irregular episode at 03:14 while sleeping.",
  events: ["Short spike while walking to work.", "Resting heart rate slightly above your usual baseline."],
  insights: ["Overall risk is moderate; no immediate emergency signs.", "Your resting rate trending higher implies possible fatigue."],
  actions: ["Drink 500ml of water in the next hour.", "Avoid heavy cardiovascular exercise today."],
  risk: { level: "MODERATE RISK", bpm: "78 avg", hrv: "42ms" }
};

// Pulse animation component for heart icon
const PulseHeart = () => {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.2, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={{ transform: [{ scale: pulse }] }}>
      <Heart size={18} color={theme.colors.white} fill={theme.colors.white} />
    </Animated.View>
  );
};

// Animated metric card component
const MetricCard = ({ label, value, delay }: { label: string; value: string; delay: number }) => {
  const slideUp = useRef(new Animated.Value(20)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideUp, { toValue: 0, duration: 500, delay, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(opacity, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.metricCard, { transform: [{ translateY: slideUp }], opacity }]}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </Animated.View>
  );
};

// Animated pressable button
const AnimatedButton = ({ onPress, style, children, dark }: any) => {
  const scale = useRef(new Animated.Value(1)).current;
  const handlePressIn = () => Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, tension: 200, friction: 10 }).start();
  const handlePressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 200, friction: 10 }).start();
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.actionButton, dark && styles.actionButtonDark, style]}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function TodayScreen() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [personIndex, setPersonIndex] = useState(0);
  const [syncing, setSyncing] = useState(false);

  // Screen entrance animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const heroScale = useRef(new Animated.Value(0.95)).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(30)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, [personIndex]);

  useEffect(() => {
    if (!loading && data) {
      // Staggered entrance animations
      Animated.stagger(80, [
        Animated.parallel([
          Animated.timing(headerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(headerSlide, { toValue: 0, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        ]),
        Animated.parallel([
          Animated.timing(heroOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.spring(heroScale, { toValue: 1, useNativeDriver: true, tension: 80, friction: 9 }),
        ]),
        Animated.parallel([
          Animated.timing(contentOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.timing(contentSlide, { toValue: 0, duration: 500, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        ]),
      ]).start();
    }
  }, [loading, data]);

  const loadData = () => {
    setLoading(true);
    fetchToday()
      .then(setData)
      .catch(() => setData(MOCK_DATA))
      .finally(() => setLoading(false));
  };

  const handleSyncHealth = async () => {
    if (Platform.OS !== 'android') {
      Alert.alert('Not Supported', 'Health Connect is only available on Android.');
      return;
    }
    if (syncing) return; // prevent double-tap
    setSyncing(true);

    // Defer the native work so the button animation can finish first
    setTimeout(async () => {
      try {
        const initialized = await initHealthConnect();
        if (!initialized) { setSyncing(false); return; }

        const permitted = await requestHealthPermissions();
        if (!permitted) {
          Alert.alert('Permission Denied', 'Please grant heart rate access in Health Connect settings to sync your data.');
          setSyncing(false); return;
        }

        const records = await fetchHeartRateData();
        
        // --- NEW: Send data to backend ---
        const result = await syncHealthData(records);
        
        Alert.alert(
          '✅ Sync Successful',
          `${result.message}\n\n${result.summary}`
        );
        // Refresh the story after sync
        loadData();
      } catch (e: any) {
        console.error('[TodayScreen] Sync error:', e);
        Alert.alert(
          'Sync Failed',
          'An error occurred while connecting to Health Connect. Please make sure it is installed and your watch is paired.',
        );
      } finally {
        setSyncing(false);
      }
    }, 150); // 150 ms lets the press animation complete before native calls
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Animated.View style={styles.loadingPulse}>
          <PulseHeart />
        </Animated.View>
        <Text style={styles.loadingText}>Reading your story...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* ── Header ─────────────────────────── */}
        <Animated.View style={[styles.header, { opacity: headerOpacity, transform: [{ translateY: headerSlide }] }]}>
          <View>
            <Text style={styles.headerGreeting}>Good morning</Text>
            <Text style={styles.headerName}>{PEOPLE[personIndex]}'s Health</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={() => setPersonIndex((personIndex + 1) % PEOPLE.length)} style={styles.avatarButton}>
              <Text style={styles.avatarText}>{PEOPLE[personIndex][0]}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── Hero Dark Card ──────────────────── */}
        <Animated.View style={[styles.heroCard, { opacity: heroOpacity, transform: [{ scale: heroScale }] }]}>
          {/* Status row */}
          <View style={styles.heroTopRow}>
            <View style={styles.liveChip}>
              <PulseHeart />
              <Text style={styles.liveChipText}>Live</Text>
            </View>
            <TouchableOpacity onPress={loadData}>
              <RefreshCw size={16} color="rgba(255,255,255,0.5)" />
            </TouchableOpacity>
          </View>

          {/* Risk level */}
          <Text style={styles.riskBadge}>{data?.risk?.level}</Text>
          <Text style={styles.heroStory} numberOfLines={3}>{data?.storyTitle}</Text>

          {/* Metrics row */}
          <View style={styles.metricsRow}>
            <MetricCard label="Avg BPM" value={data?.risk?.bpm ?? '—'} delay={0} />
            <View style={styles.metricDivider} />
            <MetricCard label="HRV" value={data?.risk?.hrv ?? '—'} delay={80} />
            <View style={styles.metricDivider} />
            <MetricCard label="Status" value="Stable" delay={160} />
          </View>
        </Animated.View>

        {/* ── Content ────────────────────────── */}
        <Animated.View style={{ opacity: contentOpacity, transform: [{ translateY: contentSlide }] }}>

          {/* Story sections */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Zap size={14} color={theme.colors.black} />
              <Text style={styles.sectionTitle}>What happened</Text>
            </View>
            {data?.events?.map((evt: string, i: number) => (
              <View key={i} style={styles.storyRow}>
                <View style={styles.dot} />
                <Text style={styles.storyText}>{evt}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <TrendingUp size={14} color={theme.colors.black} />
              <Text style={styles.sectionTitle}>What it means</Text>
            </View>
            {data?.insights?.map((ins: string, i: number) => (
              <View key={i} style={styles.storyRow}>
                <View style={styles.dot} />
                <Text style={styles.storyText}>{ins}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Activity size={14} color={theme.colors.black} />
              <Text style={styles.sectionTitle}>What you can do</Text>
            </View>
            {data?.actions?.map((act: string, i: number) => (
              <View key={i} style={styles.actionItemRow}>
                <View style={styles.actionBullet}>
                  <Text style={styles.actionBulletNum}>{i + 1}</Text>
                </View>
                <Text style={styles.storyText}>{act}</Text>
              </View>
            ))}
          </View>

          {/* AI Explanation card */}
          <TouchableOpacity style={styles.explanationCard} activeOpacity={0.8}>
            <View>
              <Text style={styles.explanationTitle}>View AI Analysis</Text>
              <Text style={styles.explanationSub}>Predictive risk breakdown →</Text>
            </View>
            <ChevronRight size={20} color={theme.colors.black} />
          </TouchableOpacity>

          {/* CTA Buttons */}
          <View style={styles.ctaRow}>
            <AnimatedButton onPress={handleSyncHealth} dark style={styles.ctaBtnFull}>
              <Heart size={16} color={theme.colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.ctaTextDark}>{syncing ? 'Syncing...' : 'Sync Health Data'}</Text>
            </AnimatedButton>
          </View>

        </Animated.View>

        {/* Bottom padding for floating tab bar */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  loadingContainer: {
    flex: 1, backgroundColor: theme.colors.cardDark,
    alignItems: 'center', justifyContent: 'center',
  },
  loadingPulse: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  loadingText: {
    ...theme.typography.body,
    color: 'rgba(255,255,255,0.5)',
  },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },

  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 20, paddingTop: 8,
  },
  headerGreeting: { ...theme.typography.caption, color: theme.colors.gray500 },
  headerName: { ...theme.typography.h2, color: theme.colors.text, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatarButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: theme.colors.cardDark,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { ...theme.typography.captionMedium, color: theme.colors.white },

  // Hero Card
  heroCard: {
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.xl,
    padding: 24,
    marginBottom: 24,
    ...theme.shadows.lg,
  },
  heroTopRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 16,
  },
  liveChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: theme.borderRadius.full,
  },
  liveChipText: { ...theme.typography.smallBold, color: theme.colors.white },
  riskBadge: {
    ...theme.typography.label, color: 'rgba(255,255,255,0.5)',
    letterSpacing: 2, marginBottom: 8,
  },
  heroStory: {
    ...theme.typography.h3, color: theme.colors.white,
    lineHeight: 28, marginBottom: 24,
  },
  metricsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: theme.borderRadius.md, padding: 16,
  },
  metricCard: { flex: 1, alignItems: 'center' },
  metricValue: { ...theme.typography.h3, color: theme.colors.white, marginBottom: 2 },
  metricLabel: { ...theme.typography.small, color: 'rgba(255,255,255,0.4)' },
  metricDivider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.12)' },

  // Sections
  section: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 18,
    marginBottom: 12,
    ...theme.shadows.sm,
  },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginBottom: 14,
  },
  sectionTitle: { ...theme.typography.captionMedium, color: theme.colors.text, letterSpacing: 0.5 },
  storyRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  dot: {
    width: 5, height: 5, borderRadius: 3,
    backgroundColor: theme.colors.gray300, marginTop: 9, marginRight: 10,
  },
  storyText: { ...theme.typography.body, color: theme.colors.textSecondary, flex: 1, lineHeight: 22 },
  actionItemRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  actionBullet: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: theme.colors.black,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 10, marginTop: 3,
  },
  actionBulletNum: { ...theme.typography.small, color: theme.colors.white, fontWeight: '700' },

  // Explanation card
  explanationCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 18, marginBottom: 12,
    borderWidth: 1, borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  explanationTitle: { ...theme.typography.h4, color: theme.colors.text, marginBottom: 2 },
  explanationSub: { ...theme.typography.caption, color: theme.colors.textSecondary },

  // CTA
  ctaRow: { gap: 10, marginTop: 4 },
  ctaBtnFull: { width: '100%' },
  actionButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1, borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  actionButtonDark: { backgroundColor: theme.colors.black, borderColor: 'transparent' },
  ctaTextDark: { ...theme.typography.bodyMedium, color: theme.colors.white },
  ctaTextLight: { ...theme.typography.bodyMedium, color: theme.colors.black },
});
