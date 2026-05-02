import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { ChevronRight, Clock } from 'lucide-react-native';
import { fetchTimeline } from '../api';

const MOCK_TIMELINE = [{
  id: 'd1', date: 'Today', summary: 'Mostly stable day with one minor sleep anomaly.',
  events: [
    { id: 'e1', time: '03:14 AM', title: 'Heart Rate Spike', description: 'Brief elevation to 110bpm during sleep.', severity: 'Info' },
    { id: 'e2', time: '08:30 AM', title: 'Morning Walk', description: 'Normal cardiovascular response detected.', severity: 'Good' },
  ]
}];

const EventCard = ({ event, index }: { event: any; index: number }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const slideX = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, delay: index * 100, useNativeDriver: true }),
      Animated.timing(slideX, { toValue: 0, duration: 400, delay: index * 100, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  }, []);

  const isGood = event.severity === 'Good';

  return (
    <Animated.View style={{ opacity, transform: [{ translateX: slideX }] }}>
      <TouchableOpacity style={styles.eventCard} activeOpacity={0.75}>
        <View style={styles.eventLeft}>
          <View style={[styles.severityDot, isGood && styles.severityDotGood]} />
        </View>
        <View style={styles.eventContent}>
          <View style={styles.eventTopRow}>
            <Text style={styles.eventTime}>{event.time}</Text>
            <View style={[styles.severityPill, isGood && styles.severityPillGood]}>
              <Text style={[styles.severityText, isGood && styles.severityTextGood]}>{event.severity}</Text>
            </View>
          </View>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventDesc}>{event.description}</Text>
        </View>
        <ChevronRight size={16} color={theme.colors.gray400} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function TimelineScreen() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Today');

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-15)).current;

  useEffect(() => {
    fetchTimeline()
      .then(setData)
      .catch(() => setData(MOCK_TIMELINE))
      .finally(() => {
        setLoading(false);
        Animated.parallel([
          Animated.timing(headerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(headerSlide, { toValue: 0, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        ]).start();
      });
  }, []);

  const filters = ['Today', '7 days', '30 days'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.View style={[styles.header, { opacity: headerOpacity, transform: [{ translateY: headerSlide }] }]}>
        <Text style={styles.headerTitle}>Your Story</Text>
        <Text style={styles.headerSub}>Health narrative history</Text>
        <View style={styles.filtersRow}>
          {filters.map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>

      <FlatList
        data={data}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.dayGroup}>
            <View style={styles.dateRow}>
              <Clock size={13} color={theme.colors.gray400} />
              <Text style={styles.dateLabel}>{item.date}</Text>
            </View>
            <Text style={styles.daySummary}>{item.summary}</Text>
            {item.events.map((event: any, i: number) => (
              <EventCard key={event.id} event={event} index={i} />
            ))}
          </View>
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  headerTitle: { ...theme.typography.h1, color: theme.colors.text },
  headerSub: { ...theme.typography.caption, color: theme.colors.gray500, marginTop: 2, marginBottom: 16 },
  filtersRow: { flexDirection: 'row', gap: 8 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1, borderColor: theme.colors.border,
  },
  filterChipActive: { backgroundColor: theme.colors.black, borderColor: theme.colors.black },
  filterText: { ...theme.typography.captionMedium, color: theme.colors.gray500 },
  filterTextActive: { color: theme.colors.white },
  listContent: { padding: 20 },
  dayGroup: { marginBottom: 28 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  dateLabel: { ...theme.typography.captionMedium, color: theme.colors.gray500, letterSpacing: 0.5 },
  daySummary: { ...theme.typography.body, color: theme.colors.text, marginBottom: 16, fontWeight: '500' },
  eventCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: 16, marginBottom: 10,
    ...theme.shadows.sm,
  },
  eventLeft: { marginRight: 14, alignItems: 'center', justifyContent: 'center' },
  severityDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: theme.colors.gray300,
  },
  severityDotGood: { backgroundColor: theme.colors.black },
  eventContent: { flex: 1 },
  eventTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  eventTime: { ...theme.typography.small, color: theme.colors.gray400 },
  severityPill: {
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.gray100,
  },
  severityPillGood: { backgroundColor: theme.colors.black },
  severityText: { ...theme.typography.label, color: theme.colors.gray600 },
  severityTextGood: { color: theme.colors.white },
  eventTitle: { ...theme.typography.h4, color: theme.colors.text, marginBottom: 4 },
  eventDesc: { ...theme.typography.caption, color: theme.colors.textSecondary },
});
