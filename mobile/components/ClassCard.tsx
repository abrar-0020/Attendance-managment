import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, LayoutAnimation } from 'react-native';
import { Text } from '@/components/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { useThemeContext } from '../context/ThemeContext';
import { StatusMark, tileColor } from './AppleUI';

const STATUS_LABELS: any = {
  present: 'Present',
  absent: 'Absent',
  unmarked: 'Unmarked',
  cancelled: 'Cancelled',
};

export default function ClassCard({ cls, status, onUpdateStatus }: any) {
  const { theme } = useThemeContext();
  const [showMenu, setShowMenu] = useState(false);

  const toggleMenu = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowMenu(!showMenu);
  };

  const handleUpdate = (newStatus: string) => {
    onUpdateStatus(cls.subject, cls.hour, newStatus);
    setShowMenu(false);
  };

  const isCancelled = status === 'cancelled';
  const styles = makeStyles(theme);

  return (
    <View style={[styles.cardContainer, isCancelled && styles.cardCancelled]}>
      <TouchableOpacity activeOpacity={0.85} onPress={toggleMenu} style={styles.cardRow}>
        <View style={[styles.tile, { backgroundColor: tileColor(cls.subject || '') }]}>
          <Text style={styles.tileBig}>{String(cls.hour).padStart(2, '0')}</Text>
          <Text style={styles.tileSmall}>Hour</Text>
        </View>
        <View style={styles.rightContent}>
          <Text style={[styles.subjectName, isCancelled && styles.textLineThrough]} numberOfLines={1}>
            {cls.subjectName || cls.subject}
          </Text>
          <Text style={[styles.meta, isCancelled && styles.textLineThrough]} numberOfLines={1}>
            {cls.starttime || '-'} – {cls.endtime || '-'} · Room {cls.room || 'TBA'}
          </Text>
        </View>
        <View style={styles.statusCol}>
          <StatusMark status={status} />
          <Text style={styles.statusText}>{STATUS_LABELS[status]}</Text>
        </View>
      </TouchableOpacity>

      {showMenu && (
        <View style={styles.menuArea}>
          <View style={styles.menuButtons}>
            <TouchableOpacity style={styles.menuOption} onPress={() => handleUpdate('present')}>
              <MaterialIcons name="check" size={20} color={theme.colors.secondary} />
              <Text style={[styles.menuOptionText, { color: theme.colors.secondary }]}>Present</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuOption} onPress={() => handleUpdate('absent')}>
              <MaterialIcons name="close" size={20} color={theme.colors.error} />
              <Text style={[styles.menuOptionText, { color: theme.colors.error }]}>Absent</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuOption} onPress={() => handleUpdate('unmarked')}>
              <MaterialIcons name="undo" size={20} color={theme.colors.onSurfaceVariant} />
              <Text style={[styles.menuOptionText, { color: theme.colors.onSurfaceVariant }]}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuOption} onPress={() => handleUpdate('cancelled')}>
              <MaterialIcons name="block" size={20} color={theme.colors.error} />
              <Text style={[styles.menuOptionText, { color: theme.colors.error }]}>Cancel Class</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const makeStyles = (theme: any) => StyleSheet.create({
  cardContainer: { marginBottom: 12, borderRadius: 26, overflow: 'hidden', backgroundColor: theme.colors.surface },
  cardCancelled: { opacity: 0.6 },
  cardRow: { flexDirection: 'row', padding: 16, alignItems: 'center', gap: 14 },
  tile: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tileBig: { fontSize: 19, fontWeight: '700', color: '#fff', lineHeight: 21 },
  tileSmall: { fontSize: 11, fontWeight: '500', color: 'rgba(255,255,255,0.85)' },
  rightContent: { flex: 1 },
  subjectName: { fontSize: 16, color: theme.colors.onSurface },
  meta: { fontSize: 14, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  statusCol: { alignItems: 'center', gap: 3 },
  statusText: { fontSize: 11, fontWeight: '500', color: theme.colors.onSurfaceVariant },
  textLineThrough: { textDecorationLine: 'line-through', color: theme.colors.onSurfaceVariant },
  menuArea: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.outline },
  menuButtons: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 },
  menuOption: { alignItems: 'center', gap: 4 },
  menuOptionText: { fontSize: 12, fontWeight: '500' },
});
