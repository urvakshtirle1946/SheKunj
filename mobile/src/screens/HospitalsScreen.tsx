import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Animated, Easing, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { MapPin, Navigation, Clock } from 'lucide-react-native';
import { fetchHospitals } from '../api';

const MOCK_HOSPITALS = [
  { id: '1', name: 'General City Hospital', distance: '1.2 mi', eta: '5 min', tags: ['Cardiac Unit', 'ER Open'] },
  { id: '2', name: 'St. Jude Medical Center', distance: '3.5 mi', eta: '12 min', tags: ['ER Open'] },
  { id: '3', name: 'Sunrise Heart Clinic', distance: '4.8 mi', eta: '18 min', tags: ['Cardiologist On-Call'] },
];

const HospitalCard = ({ item, index }: { item: any; index: number }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(20)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 450, delay: index * 100, useNativeDriver: true }),
      Animated.timing(slideY, { toValue: 0, duration: 450, delay: index * 100, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  }, []);

  const handlePressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ opacity, transform: [{ translateY: slideY }, { scale }] }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.hospitalCard}
      >
        <View style={styles.hospitalIcon}>
          <MapPin size={18} color={theme.colors.white} />
        </View>
        <View style={styles.hospitalInfo}>
          <Text style={styles.hospitalName}>{item.name}</Text>
          <View style={styles.hospitalMeta}>
            <Clock size={12} color={theme.colors.gray400} />
            <Text style={styles.hospitalEta}>{item.eta} · {item.distance}</Text>
          </View>
          <View style={styles.tagsRow}>
            {item.tags.map((tag: string) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
        <TouchableOpacity style={styles.navButton}>
          <Navigation size={18} color={theme.colors.black} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function HospitalsScreen() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const headerOpacity = useRef(new Animated.Value(0)).current;

  const MOCK_HOSPITALS_DATA = [
    { id: '1', name: 'General City Hospital', distance: '1.2 mi', eta: '5 min', tags: ['Cardiac Unit', 'ER Open'] },
    { id: '2', name: 'St. Jude Medical Center', distance: '3.5 mi', eta: '12 min', tags: ['ER Open'] },
    { id: '3', name: 'Sunrise Heart Clinic', distance: '4.8 mi', eta: '18 min', tags: ['Cardiologist On-Call'] },
  ];

  useEffect(() => {
    fetchHospitals()
      .then(setData)
      .catch(() => setData(MOCK_HOSPITALS_DATA))
      .finally(() => {
        setLoading(false);
        Animated.timing(headerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      });
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <Text style={styles.headerTitle}>Nearby Care</Text>
        <Text style={styles.headerSub}>Emergency-ready facilities near you</Text>
      </Animated.View>

      {/* Map Placeholder */}
      <View style={styles.mapPlaceholder}>
        <View style={styles.mapOverlay}>
          <MapPin size={28} color={theme.colors.white} />
          <Text style={styles.mapText}>Map loading...</Text>
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => <HospitalCard item={item} index={index} />}
        ListHeaderComponent={
          <Text style={styles.listHeader}>CLOSEST TO YOU</Text>
        }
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
  },
  headerTitle: { ...theme.typography.h1, color: theme.colors.text },
  headerSub: { ...theme.typography.caption, color: theme.colors.gray500, marginTop: 2 },
  mapPlaceholder: {
    height: 160,
    backgroundColor: theme.colors.gray200,
    alignItems: 'center', justifyContent: 'center',
  },
  mapOverlay: { alignItems: 'center', gap: 6 },
  mapText: { ...theme.typography.captionMedium, color: theme.colors.gray500 },
  listContent: { paddingHorizontal: 20, paddingTop: 16 },
  listHeader: { ...theme.typography.label, color: theme.colors.gray400, letterSpacing: 1.5, marginBottom: 14 },
  hospitalCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16, marginBottom: 10,
    ...theme.shadows.sm,
  },
  hospitalIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: theme.colors.black,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  hospitalInfo: { flex: 1 },
  hospitalName: { ...theme.typography.h4, color: theme.colors.text, marginBottom: 4 },
  hospitalMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  hospitalEta: { ...theme.typography.small, color: theme.colors.gray400 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: theme.colors.gray100,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: theme.borderRadius.full,
  },
  tagText: { ...theme.typography.label, color: theme.colors.gray600, fontSize: 10 },
  navButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: theme.colors.gray100,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: 10,
  },
});
