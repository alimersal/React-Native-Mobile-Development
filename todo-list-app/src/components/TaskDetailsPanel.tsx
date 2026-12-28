import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CalendarView from './CalendarView';
import {
  addDaysISO,
  formatShortDate,
  getShortWeekday,
  getTodayISO,
  Priority,
  PROTECTED_LISTS,
  SubTask,
  Task,
  updateTask,
  useAppDispatch,
} from '../store';
import { colors } from '../theme';
import {
  LIMITS,
  validateNotes,
  validateSubtaskTitle,
  validateTaskTitle,
} from '../utils/validation';

type TaskDetailsPanelProps = {
  task: Task;
  lists: string[];
  allTasks: Task[];
  onRequestDelete: (task: Task) => void;
  onNotify: (message: string, type?: 'success' | 'info') => void;
};

const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: colors.teal },
  { value: 'medium', label: 'Medium', color: colors.accent },
  { value: 'high', label: 'High', color: colors.danger },
];

export default function TaskDetailsPanel({
  task,
  lists,
  allTasks,
  onRequestDelete,
  onNotify,
}: TaskDetailsPanelProps) {
  const dispatch = useAppDispatch();
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes ?? '');
  const [newStep, setNewStep] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    setTitle(task.title);
    setNotes(task.notes ?? '');
    setNewStep('');
    setShowCalendar(false);
  }, [task.id, task.title, task.notes]);

  const subtasks: SubTask[] = task.subtasks ?? [];
  const completedSteps = subtasks.filter((s) => s.done).length;
  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  const saveTitle = () => {
    const check = validateTaskTitle(title);
    if (!check.valid) {
      setTitle(task.title);
      onNotify(check.error!, 'info');
      return;
    }
    if (check.value !== task.title) {
      dispatch(updateTask({ id: task.id, title: check.value }));
      onNotify(`Updated title to "${check.value}"`, 'info');
    }
  };

  const saveNotes = () => {
    const check = validateNotes(notes);
    if (!check.valid) {
      onNotify(check.error!, 'info');
      setNotes(check.value);
      return;
    }
    if (check.value !== (task.notes ?? '')) {
      dispatch(updateTask({ id: task.id, notes: check.value }));
      onNotify('Notes saved', 'success');
    }
  };

  const togglePriority = (priority: Priority) => {
    const next = task.priority === priority ? undefined : priority;
    dispatch(updateTask({ id: task.id, priority: next ?? ('' as Priority) }));
    onNotify(next ? `Priority set to ${next}` : 'Priority cleared', 'info');
  };

  const toggleDueDate = (dueDate?: string) => {
    const next = dueDate && task.dueDate === dueDate ? undefined : dueDate;
    dispatch(updateTask({ id: task.id, dueDate: next ?? '' }));
    setShowCalendar(false);
    onNotify(next ? `Due date: ${formatShortDate(next)}` : 'Due date cleared', 'info');
  };

  const moveToList = (listName: string) => {
    if (listName === task.list) return;
    dispatch(updateTask({ id: task.id, list: listName }));
    onNotify(`Moved to "${listName}"`, 'info');
  };

  const handleAddStep = () => {
    const check = validateSubtaskTitle(newStep);
    if (!check.valid) {
      onNotify(check.error!, 'info');
      return;
    }
    const next: SubTask[] = [
      ...subtasks,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: check.value,
        done: false,
      },
    ];
    dispatch(updateTask({ id: task.id, subtasks: next }));
    setNewStep('');
  };

  const toggleStep = (stepId: string) => {
    const next = subtasks.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s));
    dispatch(updateTask({ id: task.id, subtasks: next }));
  };

  const deleteStep = (stepId: string) => {
    const next = subtasks.filter((s) => s.id !== stepId);
    dispatch(updateTask({ id: task.id, subtasks: next }));
  };

  const createdLabel = task.createdAt
    ? new Date(task.createdAt).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : `${getShortWeekday(todayISO)} · Just now`;

  const scheduleLabel = task.dueDate
    ? `${getShortWeekday(task.dueDate)} · ${formatShortDate(task.dueDate)}`
    : 'Unscheduled';

  const editableLists = lists.filter((l) => !PROTECTED_LISTS.includes(l));

  return (
    <View style={styles.panel}>
      {/* Minimal Header (No X button — tap task again to close) */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Ionicons name="information-circle" size={18} color={colors.accent} />
          <Text style={styles.headerTitle}>Task Details</Text>
        </View>
        <View style={styles.listBadge}>
          <Text style={styles.listBadgeText}>{task.list}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Primary Actions Card */}
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Pressable
              onPress={() => dispatch(updateTask({ id: task.id, done: !task.done }))}
              hitSlop={8}
            >
              <Ionicons
                name={task.done ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={task.done ? colors.accent : colors.muted}
              />
            </Pressable>
            <TextInput
              style={[styles.titleInput, task.done && styles.doneText]}
              value={title}
              maxLength={LIMITS.TASK_TITLE_MAX}
              onChangeText={setTitle}
              onBlur={saveTitle}
              onSubmitEditing={saveTitle}
              multiline
            />
            <Pressable
              onPress={() => dispatch(updateTask({ id: task.id, important: !task.important }))}
              hitSlop={8}
            >
              <Ionicons
                name={task.important ? 'star' : 'star-outline'}
                size={19}
                color={task.important ? colors.pink : colors.muted}
              />
            </Pressable>
          </View>
        </View>

        {/* Due Date Card (Tap active chip again to clear) */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Ionicons name="calendar-outline" size={15} color={colors.teal} />
            <Text style={styles.sectionLabel}>Schedule</Text>
            <Text style={task.dueDate ? styles.sectionValue : styles.sectionMuted}>
              {scheduleLabel}
            </Text>
          </View>

          <View style={styles.chipRow}>
            <Pressable
              style={[styles.chip, task.dueDate === todayISO && styles.chipActive]}
              onPress={() => toggleDueDate(todayISO)}
            >
              <Ionicons
                name="sunny-outline"
                size={12}
                color={task.dueDate === todayISO ? colors.accent : colors.muted}
              />
              <Text style={[styles.chipText, task.dueDate === todayISO && styles.chipTextActive]}>
                Today
              </Text>
            </Pressable>

            <Pressable
              style={[styles.chip, task.dueDate === tomorrowISO && styles.chipActive]}
              onPress={() => toggleDueDate(tomorrowISO)}
            >
              <Text
                style={[styles.chipText, task.dueDate === tomorrowISO && styles.chipTextActive]}
              >
                Tomorrow
              </Text>
            </Pressable>

            <Pressable
              style={[styles.chip, showCalendar && styles.chipActive]}
              onPress={() => setShowCalendar((prev) => !prev)}
            >
              <Ionicons
                name="calendar-outline"
                size={12}
                color={showCalendar ? colors.accent : colors.muted}
              />
              <Text style={[styles.chipText, showCalendar && styles.chipTextActive]}>
                Calendar
              </Text>
            </Pressable>
          </View>

          {showCalendar && (
            <CalendarView
              compact
              selectedDate={task.dueDate}
              onSelectDate={(iso) => toggleDueDate(iso)}
              tasks={allTasks}
            />
          )}
        </View>

        {/* Tags & Priority Card (Tap active chip again to turn off) */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Ionicons name="flag-outline" size={15} color={colors.pink} />
            <Text style={styles.sectionLabel}>Priority & Tags</Text>
          </View>

          <View style={styles.chipRow}>
            {PRIORITIES.map((p) => {
              const active = task.priority === p.value;
              return (
                <Pressable
                  key={p.value}
                  style={[
                    styles.chip,
                    active && { borderColor: p.color, backgroundColor: `${p.color}22` },
                  ]}
                  onPress={() => togglePriority(p.value)}
                >
                  <View style={[styles.priorityDot, { backgroundColor: p.color }]} />
                  <Text style={[styles.chipText, active && { color: p.color }]}>{p.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.chipRow}>
            <Pressable
              style={[
                styles.chip,
                task.assignedToMe && {
                  borderColor: colors.green,
                  backgroundColor: 'rgba(122, 168, 137, 0.16)',
                },
              ]}
              onPress={() => {
                const next = !task.assignedToMe;
                dispatch(updateTask({ id: task.id, assignedToMe: next }));
                onNotify(
                  next ? 'Added to "Assigned to me"' : 'Removed from "Assigned to me"',
                  'info'
                );
              }}
            >
              <Ionicons
                name="person-outline"
                size={12}
                color={task.assignedToMe ? colors.green : colors.muted}
              />
              <Text style={[styles.chipText, task.assignedToMe && { color: colors.green }]}>
                Assigned to me
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.chip,
                task.flagged && {
                  borderColor: colors.red,
                  backgroundColor: 'rgba(209, 122, 122, 0.16)',
                },
              ]}
              onPress={() => {
                const next = !task.flagged;
                dispatch(updateTask({ id: task.id, flagged: next }));
                onNotify(
                  next ? 'Added to "Flagged email"' : 'Removed from "Flagged email"',
                  'info'
                );
              }}
            >
              <Ionicons
                name="flag-outline"
                size={12}
                color={task.flagged ? colors.red : colors.muted}
              />
              <Text style={[styles.chipText, task.flagged && { color: colors.red }]}>
                Flagged email
              </Text>
            </Pressable>
          </View>

          {editableLists.length > 1 && (
            <>
              <View style={styles.innerDivider} />
              <View style={styles.chipRow}>
                {editableLists.map((l) => {
                  const active = task.list === l;
                  return (
                    <Pressable
                      key={l}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => moveToList(l)}
                    >
                      <Ionicons
                        name="list-outline"
                        size={12}
                        color={active ? colors.accent : colors.muted}
                      />
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{l}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </View>

        {/* Subtasks / Steps Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Ionicons name="git-branch-outline" size={15} color={colors.green} />
            <Text style={styles.sectionLabel}>Steps</Text>
            {subtasks.length > 0 && (
              <Text style={styles.sectionValue}>
                {completedSteps}/{subtasks.length}
              </Text>
            )}
          </View>

          {subtasks.map((step) => (
            <View key={step.id} style={styles.stepRow}>
              <Pressable onPress={() => toggleStep(step.id)} hitSlop={6}>
                <Ionicons
                  name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={17}
                  color={step.done ? colors.green : colors.muted}
                />
              </Pressable>
              <Text style={[styles.stepText, step.done && styles.doneText]} numberOfLines={2}>
                {step.title}
              </Text>
              <Pressable onPress={() => deleteStep(step.id)} hitSlop={6}>
                <Ionicons name="trash-outline" size={14} color={colors.subtle} />
              </Pressable>
            </View>
          ))}

          <View style={styles.addStepRow}>
            <Pressable onPress={handleAddStep} hitSlop={6}>
              <Ionicons name="add" size={18} color={colors.accent} />
            </Pressable>
            <TextInput
              style={styles.addStepInput}
              placeholder="Add step..."
              placeholderTextColor={colors.subtle}
              value={newStep}
              maxLength={LIMITS.SUBTASK_MAX}
              onChangeText={setNewStep}
              onSubmitEditing={handleAddStep}
              returnKeyType="done"
            />
          </View>
        </View>

        {/* Notes Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text-outline" size={15} color={colors.muted} />
            <Text style={styles.sectionLabel}>Notes</Text>
            <Text style={styles.sectionMuted}>
              {notes.length}/{LIMITS.NOTES_MAX}
            </Text>
          </View>
          <TextInput
            style={styles.notesInput}
            placeholder="Write notes or extra context..."
            placeholderTextColor={colors.subtle}
            value={notes}
            maxLength={LIMITS.NOTES_MAX}
            onChangeText={setNotes}
            onBlur={saveNotes}
            multiline
            textAlignVertical="top"
          />
          {notes !== (task.notes ?? '') && (
            <Pressable style={styles.saveNotesBtn} onPress={saveNotes}>
              <Text style={styles.saveNotesText}>Save notes</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.createdText}>{createdLabel}</Text>
        <Pressable style={styles.deleteBtn} onPress={() => onRequestDelete(task)} hitSlop={6}>
          <Ionicons name="trash-outline" size={15} color={colors.danger} />
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: 310,
    backgroundColor: colors.sidebar,
    borderLeftWidth: 1,
    borderLeftColor: colors.sidebarBorder,
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.sidebarBorder,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  listBadge: {
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
  },
  listBadgeText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 12,
    gap: 10,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  titleInput: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 0,
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
    flex: 1,
  },
  sectionValue: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '600',
  },
  sectionMuted: {
    color: colors.subtle,
    fontSize: 11,
  },
  innerDivider: {
    height: 1,
    backgroundColor: colors.sidebarBorder,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 7,
    backgroundColor: colors.sidebar,
    borderWidth: 1,
    borderColor: colors.sidebarBorder,
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.sidebar,
    borderRadius: 6,
    paddingVertical: 7,
    paddingHorizontal: 9,
  },
  stepText: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
  },
  addStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.searchBg,
    borderWidth: 1,
    borderColor: colors.searchBorder,
    borderRadius: 6,
    paddingHorizontal: 10,
  },
  addStepInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    paddingVertical: 7,
  },
  notesInput: {
    minHeight: 78,
    backgroundColor: colors.searchBg,
    borderWidth: 1,
    borderColor: colors.searchBorder,
    borderRadius: 7,
    padding: 9,
    color: colors.text,
    fontSize: 13,
  },
  saveNotesBtn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  saveNotesText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: colors.sidebarBorder,
  },
  createdText: {
    color: colors.subtle,
    fontSize: 11,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 6,
    backgroundColor: 'rgba(229, 115, 115, 0.12)',
  },
  deleteText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
});
