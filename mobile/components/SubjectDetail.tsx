import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import { Text } from '@/components/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { storage } from '../services/storage';
import { useThemeContext } from '../context/ThemeContext';
import { AttendanceRing, StatusMark } from './AppleUI';

export default function SubjectDetail({ stat, onClose }: { stat: any, onClose: () => void }) {
  const { theme, isDark, toggleTheme } = useThemeContext();
  const styles = makeStyles(theme);
  const [history, setHistory] = useState<any[]>([]);
  const [room, setRoom] = useState('');
  const [threshold, setThreshold] = useState(75);

  useEffect(() => {
    loadDetails();
  }, [stat.subject]);

  const loadDetails = async () => {
    const prefs = await storage.getNotificationPrefs();
    setThreshold(prefs.attendanceThreshold || 75);

    const timetable = await storage.getTimetable();
    const tt = timetable.find((t: any) => t.subject === stat.subject);
    if (tt && tt.room) {
      setRoom(tt.room);
    }

    const allRecords = await storage.getRecords();
    const subjectRecords = allRecords
      .filter((r: any) => r.subject === stat.subject && r.status !== 'unmarked')
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setHistory(subjectRecords);
  };

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const attendNext = stat.total >= 0 ? Math.round(((stat.attended + 1) / (stat.total + 1)) * 100) : 0;
  const missNext = stat.total >= 0 ? Math.round((stat.attended / (stat.total + 1)) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={onClose}>
          <MaterialIcons name="chevron-left" size={28} color={theme.colors.onSurface} />
        </TouchableOpacity>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subjectTitle}>
          {stat.subjectName && stat.subjectName !== stat.subject ? stat.subjectName : (stat.name || stat.subject)}
        </Text>
        <Text style={styles.subjectMeta}>
          {stat.subject}{room ? ` · Room ${room}` : ''}
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <AttendanceRing percentage={stat.percentage} />
            <View style={styles.summaryCopy}>
              <Text style={styles.summaryTitle}>{stat.percentage >= threshold ? 'On Track' : 'Below Target'}</Text>
              <Text style={styles.summaryText}>
                {stat.total === 0
                  ? 'No records yet for this subject.'
                  : stat.percentage >= threshold
                    ? <>You can miss <Text style={styles.summaryStrong}>{stat.buffer} more class{stat.buffer !== 1 ? 'es' : ''}</Text> and stay above {threshold}%.</>
                    : <>Your target is <Text style={styles.summaryStrong}>{threshold}%</Text>. Attend the next {stat.needed} class{stat.needed !== 1 ? 'es' : ''} to reach it.</>}
              </Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stat.attended}</Text>
              <Text style={styles.statLabel}>Attended</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stat.total - stat.attended}</Text>
              <Text style={styles.statLabel}>Missed</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{stat.total}</Text>
              <Text style={styles.statLabel}>Total Classes</Text>
            </View>
          </View>
        </View>

        {stat.total > 0 && stat.percentage < threshold && (
          <View style={styles.alertCard}>
            <MaterialIcons name="warning" size={26} color="#FF9F0A" />
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>Attend {stat.needed} class{stat.needed !== 1 ? 'es' : ''} to reach {threshold}%</Text>
              <Text style={styles.alertText}>Missing the next class drops you to {missNext}%.</Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>What If?</Text>
        <View style={styles.whatRow}>
          <View style={styles.whatCard}>
            <Text style={[styles.whatValue, { color: theme.colors.secondary }]}>{attendNext}%</Text>
            <Text style={styles.whatLabel}>If you attend the next class</Text>
          </View>
          <View style={styles.whatCard}>
            <Text style={[styles.whatValue, { color: theme.colors.error }]}>{missNext}%</Text>
            <Text style={styles.whatLabel}>If you miss the next class</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent History</Text>
        <View style={styles.historyList}>
          {history.length > 0 ? (
            history.map((record, idx) => {
              const dateObj = new Date(record.date);
              const dayStr = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
              const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              return (
                <View key={idx} style={[styles.historyItem, idx > 0 && styles.historyItemBorder]}>
                  <View style={styles.historyLeft}>
                    <Text style={styles.historyDate}>{dayStr}, {dateStr}</Text>
                    <Text style={styles.historyMeta}>Hour {record.hour}</Text>
                  </View>
                  <View style={styles.historyRight}>
                    <StatusMark status={record.status} />
                    <Text style={styles.statusText}>{capitalize(record.status)}</Text>
                  </View>
                </View>
              );
            })
          ) : (
            <Text style={styles.emptyText}>No attendance history available.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: theme.colors.surfaceVariant,
    alignItems: 'center', justifyContent: 'center',
  },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  subjectTitle: { fontSize: 30, fontWeight: '700', letterSpacing: -0.4, lineHeight: 36, color: theme.colors.onSurface, marginTop: 8 },
  subjectMeta: { fontSize: 15, fontWeight: '500', color: theme.colors.onSurfaceVariant, marginTop: 6 },
  summaryCard: { backgroundColor: theme.colors.surface, borderRadius: 26, padding: 20, marginTop: 18 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  summaryCopy: { flex: 1 },
  summaryTitle: { fontSize: 17, fontWeight: '600', color: theme.colors.onSurface },
  summaryText: { fontSize: 15, lineHeight: 21, color: theme.colors.onSurfaceVariant, marginTop: 5 },
  summaryStrong: { fontWeight: '600', color: theme.colors.onSurface },
  statsRow: { flexDirection: 'row', marginTop: 18, paddingTop: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.outline },
  stat: { flex: 1 },
  statValue: { fontSize: 20, fontWeight: '600', color: theme.colors.onSurface },
  statLabel: { fontSize: 13, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  alertCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,159,10,0.16)', borderRadius: 20, padding: 16, marginTop: 16 },
  alertTitle: { fontSize: 16, fontWeight: '600', color: theme.colors.onSurface },
  alertText: { fontSize: 14, color: theme.colors.onSurfaceVariant, marginTop: 2 },
  sectionTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3, color: theme.colors.onSurface, marginTop: 26, marginBottom: 10 },
  whatRow: { flexDirection: 'row', gap: 12 },
  whatCard: { flex: 1, backgroundColor: theme.colors.surface, borderRadius: 26, padding: 16 },
  whatValue: { fontSize: 26, fontWeight: '700' },
  whatLabel: { fontSize: 13, lineHeight: 18, color: theme.colors.onSurfaceVariant, marginTop: 2 },
  historyList: { backgroundColor: theme.colors.surface, borderRadius: 26, overflow: 'hidden' },
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, minHeight: 60 },
  historyItemBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.outline, marginLeft: 16 },
  historyLeft: { flex: 1 },
  historyDate: { fontSize: 16, color: theme.colors.onSurface },
  historyMeta: { fontSize: 14, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  historyRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusText: { fontSize: 15, color: theme.colors.onSurfaceVariant },
  emptyText: { padding: 24, textAlign: 'center', color: theme.colors.onSurfaceVariant, fontSize: 15 },
});
