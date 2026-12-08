import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Modal, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from '@/components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { storage } from '../../services/storage';
import { useFocusEffect } from 'expo-router';
import { useThemeContext } from '../../context/ThemeContext';
import SubjectDetail from '../../components/SubjectDetail';
import { AnimatedFadeIn } from '../../components/AnimatedFadeIn';
import { AttendanceRing, Chevron, tileColor } from '../../components/AppleUI';

export default function AnalyticsView() {
  const { theme } = useThemeContext();
  const styles = makeStyles(theme);
  
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, percentage: 0 });
  const [subjectStats, setSubjectStats] = useState<any[]>([]);
  const [timeFilter, setTimeFilter] = useState('This Year');
  const [selectedStat, setSelectedStat] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [timeFilter])
  );

  const loadStats = async () => {
    const timetable = await storage.getTimetable() || [];
    const allRecords = await storage.getRecords() || [];
    const baseCounts = await storage.getBaseCounts() || {};

    const now = new Date();
    let records = allRecords;

    if (timeFilter === 'This Month') {
      records = allRecords.filter((r: any) => {
        const d = new Date(r.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
    } else if (timeFilter === 'Last Month') {
      const lastMonth = new Date();
      lastMonth.setMonth(now.getMonth() - 1);
      records = allRecords.filter((r: any) => {
        const d = new Date(r.date);
        return d.getMonth() === lastMonth.getMonth() && d.getFullYear() === lastMonth.getFullYear();
      });
    } else if (timeFilter === 'This Year') {
      records = allRecords.filter((r: any) => {
        const d = new Date(r.date);
        return d.getFullYear() === now.getFullYear();
      });
    }

    let subjects = [...new Set(timetable.map((t: any) => t.subject))].filter(Boolean);
    const recordSubjects = [...new Set(allRecords.map((r: any) => r.subject))].filter(Boolean);
    
    recordSubjects.forEach(rs => {
      if (!subjects.includes(rs)) {
        subjects.push(rs);
      }
    });
    
    // 1. Calculate Subject Breakdown (ALWAYS ALL-TIME)
    const statsArray: any[] = [];
    subjects.forEach((sub: any) => {
      const subRecords = allRecords.filter((r: any) => r.subject === sub && r.status !== 'unmarked');
      const presentRecs = subRecords.filter((r: any) => r.status === 'present').length;
      const totalRecs = subRecords.length;
      const baseTotal = baseCounts[sub] ? baseCounts[sub].total : 0;
      const baseAttended = baseCounts[sub] ? baseCounts[sub].attended : 0;
      
      const overallSubAttended = presentRecs + baseAttended;
      const overallSubTotal = totalRecs + baseTotal;
      
      let buffer = 0;
      let needed = 0;
      let percentage = 0;
      if (overallSubTotal > 0) {
        percentage = Math.round((overallSubAttended / overallSubTotal) * 100);
        if (percentage >= 75) buffer = Math.floor((overallSubAttended / 0.75) - overallSubTotal);
        else needed = Math.ceil(3 * overallSubTotal - 4 * overallSubAttended);
      }
      
      statsArray.push({
        subject: sub,
        name: timetable.find((t: any) => t.subject === sub)?.subjectName || sub,
        attended: overallSubAttended,
        total: overallSubTotal,
        percentage,
        buffer,
        needed
      });
    });

    statsArray.sort((a, b) => a.percentage - b.percentage);
    setSubjectStats(statsArray);

    // 2. Calculate Top Summary Stats (AFFECTED BY TIME FILTER)
    let totalAttended = 0;
    let totalClasses = 0;
    
    subjects.forEach((sub: any) => {
      const subRecords = records.filter((r: any) => r.subject === sub && r.status !== 'unmarked');
      const presentRecs = subRecords.filter((r: any) => r.status === 'present').length;
      const totalRecs = subRecords.length;
      
      const includeBase = timeFilter === 'This Year' || timeFilter === 'All Time';
      const baseTotal = includeBase && baseCounts[sub] ? baseCounts[sub].total : 0;
      const baseAttended = includeBase && baseCounts[sub] ? baseCounts[sub].attended : 0;
      
      totalAttended += presentRecs + baseAttended;
      totalClasses += totalRecs + baseTotal;
    });

    const percentage = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0;
    setStats({ 
      total: totalClasses, 
      present: totalAttended, 
      absent: totalClasses - totalAttended, 
      percentage 
    });
  };

  const FilterPill = ({ label }: { label: string }) => {
    const isActive = timeFilter === label;
    return (
      <TouchableOpacity
        style={[styles.filterPill, isActive && styles.filterPillActive]}
        onPress={() => setTimeFilter(label)}
        activeOpacity={0.8}
      >
        <Text style={[styles.filterPillText, isActive && styles.filterPillTextActive]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <>
      <AnimatedFadeIn delay={0}>
        <Text style={styles.pageKicker}>Subjects</Text>
        <Text style={styles.pageTitle}>Analytics</Text>
      </AnimatedFadeIn>

      <AnimatedFadeIn delay={50}>
        <View style={styles.segmented}>
          <FilterPill label="This Year" />
          <FilterPill label="This Month" />
          <FilterPill label="Last Month" />
          <FilterPill label="All Time" />
        </View>
      </AnimatedFadeIn>

      <AnimatedFadeIn delay={100}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <AttendanceRing percentage={stats.percentage} />
            <View style={styles.summaryCopy}>
              <Text style={styles.summaryTitle}>{stats.percentage >= 75 ? 'On Track' : 'At Risk'}</Text>
              <Text style={styles.summaryText}>{timeFilter} attendance across all subjects.</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stats.present}</Text>
              <Text style={styles.statLabel}>Present</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stats.absent}</Text>
              <Text style={styles.statLabel}>Absent</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total Classes</Text>
            </View>
          </View>
        </View>
      </AnimatedFadeIn>

      <AnimatedFadeIn delay={150}>
        <Text style={styles.sectionTitle}>Subject Breakdown</Text>
      </AnimatedFadeIn>
    </>
  );

  const renderSubject = ({ item: sub, index }: { item: any, index: number }) => {
    const pctColor = sub.percentage >= 75 ? theme.colors.secondary : (sub.percentage >= 65 ? '#FF9F0A' : theme.colors.error);
    return (
      <AnimatedFadeIn delay={150 + (index * 40)}>
        <TouchableOpacity onPress={() => setSelectedStat(sub)} style={styles.subjectCard} activeOpacity={0.85}>
          <View style={styles.subjectRow}>
            <View style={[styles.subjectTile, { backgroundColor: tileColor(sub.subject) }]}>
              <MaterialIcons name="menu-book" size={22} color="#fff" />
            </View>
            <View style={styles.subjectInfo}>
              <Text style={styles.subjectName} numberOfLines={1}>{sub.name}</Text>
              <Text style={styles.subjectMeta}>
                {sub.attended}/{sub.total} classes{sub.total > 0 ? (sub.percentage >= 75 ? ` · ${sub.buffer} bunks left` : ` · attend ${sub.needed} to reach 75%`) : ''}
              </Text>
            </View>
            <Text style={[styles.subjectPct, { color: pctColor }]}>{sub.percentage}%</Text>
            <Chevron />
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, {
              width: `${Math.min(sub.percentage, 100)}%`,
              backgroundColor: pctColor,
            }]} />
            <View style={styles.targetTick} />
          </View>
        </TouchableOpacity>
      </AnimatedFadeIn>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={subjectStats}
        keyExtractor={(item) => item.subject}
        ListHeaderComponent={renderHeader()}
        renderItem={renderSubject}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <AnimatedFadeIn delay={150}>
            <View style={styles.subjectCard}>
              <Text style={styles.emptyText}>No subject data available.</Text>
            </View>
          </AnimatedFadeIn>
        }
      />

      <Modal visible={!!selectedStat} animationType="slide" onRequestClose={() => setSelectedStat(null)}>
        {selectedStat && <SubjectDetail stat={selectedStat} onClose={() => setSelectedStat(null)} />}
      </Modal>
    </SafeAreaView>
  );
}

const makeStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 120 },
  pageKicker: { fontSize: 15, fontWeight: '500', color: theme.colors.onSurfaceVariant },
  pageTitle: { fontSize: 34, fontWeight: '700', letterSpacing: -0.4, color: theme.colors.onSurface, marginTop: 2 },
  segmented: { flexDirection: 'row', backgroundColor: theme.colors.surfaceVariant, borderRadius: 12, padding: 2, marginTop: 16 },
  filterPill: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  filterPillActive: { backgroundColor: theme.colors.surfaceContainerHighest },
  filterPillText: { fontSize: 13, fontWeight: '500', color: theme.colors.onSurface },
  filterPillTextActive: { fontWeight: '600' },
  summaryCard: { backgroundColor: theme.colors.surface, borderRadius: 26, padding: 20, marginTop: 18 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  summaryCopy: { flex: 1 },
  summaryTitle: { fontSize: 17, fontWeight: '600', color: theme.colors.onSurface },
  summaryText: { fontSize: 15, lineHeight: 21, color: theme.colors.onSurfaceVariant, marginTop: 5 },
  statsRow: { flexDirection: 'row', marginTop: 18, paddingTop: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.outline },
  stat: { flex: 1 },
  statValue: { fontSize: 20, fontWeight: '600', color: theme.colors.onSurface },
  statLabel: { fontSize: 13, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  sectionTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3, color: theme.colors.onSurface, marginTop: 26, marginBottom: 10 },
  emptyText: { textAlign: 'center', color: theme.colors.onSurfaceVariant, fontSize: 15, paddingVertical: 12 },
  subjectCard: { backgroundColor: theme.colors.surface, borderRadius: 26, padding: 16, marginBottom: 12 },
  subjectRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  subjectTile: { width: 44, height: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  subjectInfo: { flex: 1 },
  subjectName: { fontSize: 17, fontWeight: '600', color: theme.colors.onSurface },
  subjectMeta: { fontSize: 14, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  subjectPct: { fontSize: 22, fontWeight: '700' },
  progressBarBg: { height: 7, backgroundColor: theme.colors.surfaceVariant, borderRadius: 999, marginTop: 14 },
  progressBarFill: { height: '100%', borderRadius: 999 },
  targetTick: { position: 'absolute', left: '75%', top: -3, width: 2, height: 13, borderRadius: 2, backgroundColor: theme.colors.onSurfaceVariant },
});
