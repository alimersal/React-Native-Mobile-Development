import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addDaysISO, getTodayISO, Task } from '../store';
import { colors } from '../theme';

type CalendarViewProps = {
  selectedDate?: string;
  onSelectDate: (iso: string) => void;
  onClearDate?: () => void;
  tasks?: Task[];
  compact?: boolean;
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function buildMonthGrid(year: number, month: number): (string | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [];

  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push(iso);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function CalendarView({
  selectedDate,
  onSelectDate,
  onClearDate,
  tasks = [],
  compact = false,
}: CalendarViewProps) {
  const todayISO = getTodayISO();
  const initialDate = selectedDate || todayISO;
  const [initY, initM] = initialDate.split('-').map(Number);

  const [viewYear, setViewYear] = useState(initY);
  const [viewMonth, setViewMonth] = useState(initM - 1);

  const taskCountsByDate = useMemo(() => {
    const map: Record<string, { total: number; pending: number }> = {};
    for (const t of tasks) {
      if (!t.dueDate) continue;
      if (!map[t.dueDate]) map[t.dueDate] = { total: 0, pending: 0 };
      map[t.dueDate].total += 1;
      if (!t.done) map[t.dueDate].pending += 1;
    }
    return map;
  }, [tasks]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToDate = (iso: string) => {
    const [y, m] = iso.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    onSelectDate(iso);
  };

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {/* Quick Chips */}
      <View style={styles.quickRow}>
        <Pressable
          style={[styles.quickChip, selectedDate === todayISO && styles.quickChipActive]}
          onPress={() => jumpToDate(todayISO)}
        >
          <Text
            style={[styles.quickChipText, selectedDate === todayISO && styles.quickChipTextActive]}
          >
            Today
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.quickChip,
            selectedDate === addDaysISO(todayISO, 1) && styles.quickChipActive,
          ]}
          onPress={() => jumpToDate(addDaysISO(todayISO, 1))}
        >
          <Text
            style={[
              styles.quickChipText,
              selectedDate === addDaysISO(todayISO, 1) && styles.quickChipTextActive,
            ]}
          >
            Tomorrow
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.quickChip,
            selectedDate === addDaysISO(todayISO, 7) && styles.quickChipActive,
          ]}
          onPress={() => jumpToDate(addDaysISO(todayISO, 7))}
        >
          <Text
            style={[
              styles.quickChipText,
              selectedDate === addDaysISO(todayISO, 7) && styles.quickChipTextActive,
            ]}
          >
            Next Week
          </Text>
        </Pressable>

        {onClearDate && selectedDate && (
          <Pressable style={styles.clearChip} onPress={onClearDate}>
            <Ionicons name="close" size={13} color={colors.danger} />
            <Text style={styles.clearChipText}>Clear</Text>
          </Pressable>
        )}
      </View>

      {/* Month Header */}
      <View style={styles.monthHeader}>
        <Text style={styles.monthTitle}>{monthLabel}</Text>
        <View style={styles.monthNav}>
          <Pressable style={styles.navBtn} onPress={goPrevMonth} hitSlop={6}>
            <Ionicons name="chevron-back" size={16} color={colors.text} />
          </Pressable>
          <Pressable style={styles.navBtn} onPress={goNextMonth} hitSlop={6}>
            <Ionicons name="chevron-forward" size={16} color={colors.text} />
          </Pressable>
        </View>
      </View>

      {/* Weekday Headers */}
      <View style={styles.weekRow}>
        {WEEKDAYS.map((day) => (
          <Text key={day} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>

      {/* Days Grid */}
      <View style={styles.grid}>
        {cells.map((iso, idx) => {
          if (!iso) {
            return <View key={`empty-${idx}`} style={styles.dayCell} />;
          }
          const dayNum = Number(iso.split('-')[2]);
          const isToday = iso === todayISO;
          const isSelected = iso === selectedDate;
          const info = taskCountsByDate[iso];

          return (
            <Pressable
              key={iso}
              style={[
                styles.dayCell,
                isToday && styles.dayToday,
                isSelected && styles.daySelected,
              ]}
              onPress={() => onSelectDate(iso)}
            >
              <Text
                style={[
                  styles.dayText,
                  isToday && styles.dayTodayText,
                  isSelected && styles.daySelectedText,
                ]}
              >
                {dayNum}
              </Text>
              {info && info.total > 0 && (
                <View style={styles.dotsRow}>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: isSelected
                          ? '#ffffff'
                          : info.pending > 0
                            ? colors.accent
                            : colors.green,
                      },
                    ]}
                  />
                  {!compact && info.total > 1 && (
                    <Text
                      style={[styles.dotCount, isSelected && { color: '#ffffff' }]}
                    >
                      {info.total}
                    </Text>
                  )}
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.sidebar,
    borderWidth: 1,
    borderColor: colors.sidebarBorder,
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
  },
  containerCompact: {
    padding: 10,
    marginBottom: 6,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  quickChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  quickChipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  quickChipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  quickChipTextActive: {
    color: colors.accent,
  },
  clearChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(229, 115, 115, 0.12)',
  },
  clearChipText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  monthTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  monthNav: {
    flexDirection: 'row',
    gap: 6,
  },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekday: {
    width: '14.285%',
    textAlign: 'center',
    color: colors.subtle,
    fontSize: 11,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 7,
    gap: 1,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: colors.accent,
  },
  daySelected: {
    backgroundColor: colors.accent,
  },
  dayText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  dayTodayText: {
    color: colors.accent,
    fontWeight: '700',
  },
  daySelectedText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  dotCount: {
    fontSize: 9,
    color: colors.muted,
    fontWeight: '600',
  },
});
