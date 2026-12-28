import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatShortDate, getTodayISO, Task, updateTask, useAppDispatch } from '../store';
import { colors } from '../theme';

type TaskItemProps = {
  task: Task;
  selected?: boolean;
  onToggleDone?: (task: Task, nextDone: boolean) => void;
  onToggleImportant?: (task: Task, nextImportant: boolean) => void;
  onToggleStep?: (task: Task, stepTitle: string, nextDone: boolean) => void;
  onOpenInfo: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
};

const PRIORITY_COLORS = {
  low: colors.teal,
  medium: colors.accent,
  high: colors.danger,
};

export default function TaskItem({
  task,
  selected = false,
  onToggleDone,
  onToggleImportant,
  onToggleStep,
  onOpenInfo,
  onRequestDelete,
}: TaskItemProps) {
  const dispatch = useAppDispatch();
  const [stepsExpanded, setStepsExpanded] = useState(true);

  const handleToggleDone = () => {
    const nextDone = !task.done;
    dispatch(updateTask({ id: task.id, done: nextDone }));
    onToggleDone?.(task, nextDone);
  };

  const handleToggleImportant = () => {
    const nextImportant = !task.important;
    dispatch(updateTask({ id: task.id, important: nextImportant }));
    onToggleImportant?.(task, nextImportant);
  };

  const handleToggleSubtask = (stepId: string) => {
    const current = task.subtasks ?? [];
    const target = current.find((s) => s.id === stepId);
    if (!target) return;
    const nextDone = !target.done;
    const nextSubtasks = current.map((s) => (s.id === stepId ? { ...s, done: nextDone } : s));
    dispatch(updateTask({ id: task.id, subtasks: nextSubtasks }));
    onToggleStep?.(task, target.title, nextDone);
  };

  const todayISO = getTodayISO();
  const isOverdue = Boolean(task.dueDate && !task.done && task.dueDate < todayISO);
  const isDueToday = Boolean(task.dueDate && task.dueDate === todayISO);
  const subtasks = task.subtasks ?? [];
  const doneSteps = subtasks.filter((s) => s.done).length;
  const hasMeta = Boolean(
    task.dueDate ||
      task.priority ||
      task.assignedToMe ||
      task.flagged ||
      subtasks.length > 0 ||
      (task.notes && task.notes.trim())
  );

  return (
    <View style={[styles.wrapper, selected && styles.wrapperSelected]}>
      <View style={styles.row}>
        <Pressable
          hitSlop={10}
          onPress={handleToggleDone}
          accessibilityLabel={task.done ? 'Mark as incomplete' : 'Mark as complete'}
        >
          <Ionicons
            name={task.done ? 'checkmark-circle' : 'ellipse-outline'}
            size={22}
            color={task.done ? colors.accent : colors.muted}
          />
        </Pressable>

        {/* Clicking anywhere on the task opens the Task Info panel */}
        <Pressable
          style={styles.content}
          onPress={() => onOpenInfo(task)}
          accessibilityLabel={`Open info for ${task.title}`}
        >
          <Text style={[styles.title, task.done && styles.done]} numberOfLines={2}>
            {task.title}
          </Text>

          {hasMeta && (
            <View style={styles.metaRow}>
              {!!task.dueDate && (
                <View
                  style={[
                    styles.badge,
                    isOverdue
                      ? styles.badgeDanger
                      : isDueToday
                        ? styles.badgeAccent
                        : styles.badgeNeutral,
                  ]}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={11}
                    color={isOverdue ? colors.danger : isDueToday ? colors.accent : colors.muted}
                  />
                  <Text
                    style={[
                      styles.badgeText,
                      isOverdue
                        ? { color: colors.danger }
                        : isDueToday
                          ? { color: colors.accent }
                          : { color: colors.muted },
                    ]}
                  >
                    {formatShortDate(task.dueDate)}
                  </Text>
                </View>
              )}

              {!!task.priority && (
                <View
                  style={[
                    styles.badge,
                    task.priority === 'high'
                      ? styles.badgeDanger
                      : task.priority === 'medium'
                        ? styles.badgeAccent
                        : styles.badgeTeal,
                  ]}
                >
                  <View
                    style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[task.priority] }]}
                  />
                  <Text style={[styles.badgeText, { color: PRIORITY_COLORS[task.priority] }]}>
                    {task.priority[0].toUpperCase() + task.priority.slice(1)}
                  </Text>
                </View>
              )}

              {!!task.assignedToMe && (
                <View style={[styles.badge, styles.badgeGreen]}>
                  <Ionicons name="person-outline" size={11} color={colors.green} />
                  <Text style={[styles.badgeText, { color: colors.green }]}>Assigned</Text>
                </View>
              )}

              {!!task.flagged && (
                <View style={[styles.badge, styles.badgeRed]}>
                  <Ionicons name="flag-outline" size={11} color={colors.red} />
                  <Text style={[styles.badgeText, { color: colors.red }]}>Flagged</Text>
                </View>
              )}

              {subtasks.length > 0 && (
                <Pressable
                  style={[
                    styles.badge,
                    doneSteps === subtasks.length ? styles.badgeGreen : styles.badgeAccent,
                  ]}
                  hitSlop={6}
                  onPress={() => setStepsExpanded((prev) => !prev)}
                >
                  <Ionicons
                    name="git-branch-outline"
                    size={11}
                    color={doneSteps === subtasks.length ? colors.green : colors.accent}
                  />
                  <Text
                    style={[
                      styles.badgeText,
                      { color: doneSteps === subtasks.length ? colors.green : colors.accent },
                    ]}
                  >
                    {doneSteps}/{subtasks.length}
                  </Text>
                  <Ionicons
                    name={stepsExpanded ? 'chevron-up' : 'chevron-down'}
                    size={11}
                    color={doneSteps === subtasks.length ? colors.green : colors.accent}
                  />
                </Pressable>
              )}

              {!!(task.notes && task.notes.trim()) && (
                <View style={[styles.badge, styles.badgeNeutral, styles.badgeIconOnly]}>
                  <Ionicons name="document-text-outline" size={11} color={colors.muted} />
                </View>
              )}
            </View>
          )}
        </Pressable>

        <View style={styles.actions}>
          <Pressable
            hitSlop={8}
            onPress={handleToggleImportant}
            accessibilityLabel={task.important ? 'Remove importance' : 'Mark as important'}
          >
            <Ionicons
              name={task.important ? 'star' : 'star-outline'}
              size={18}
              color={task.important ? colors.pink : colors.muted}
            />
          </Pressable>

          <Pressable
            hitSlop={8}
            onPress={() => onRequestDelete(task)}
            accessibilityLabel="Delete task"
          >
            <Ionicons name="trash-outline" size={17} color={colors.subtle} />
          </Pressable>
        </View>
      </View>

      {/* Nested Indented Steps */}
      {subtasks.length > 0 && stepsExpanded && (
        <View style={styles.stepsBranch}>
          {subtasks.map((step, index) => (
            <Pressable
              key={step.id}
              style={[styles.stepRow, index < subtasks.length - 1 && styles.stepRowBorder]}
              onPress={() => handleToggleSubtask(step.id)}
              accessibilityLabel={`${step.done ? 'Uncheck' : 'Complete'} step ${step.title}`}
            >
              <View style={styles.branchConnector} />
              <Ionicons
                name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
                size={16}
                color={step.done ? colors.green : colors.muted}
              />
              <Text
                style={[styles.stepTitle, step.done && styles.stepDone]}
                numberOfLines={2}
              >
                {step.title}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 6,
    marginBottom: 4,
    overflow: 'hidden',
  },
  wrapperSelected: {
    borderColor: colors.accent,
    backgroundColor: '#2f3038',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontSize: 15,
  },
  done: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2.5,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeIconOnly: {
    paddingHorizontal: 6,
  },
  badgeNeutral: {
    backgroundColor: 'rgba(155, 161, 176, 0.08)',
    borderColor: 'rgba(155, 161, 176, 0.2)',
  },
  badgeAccent: {
    backgroundColor: 'rgba(127, 138, 230, 0.12)',
    borderColor: 'rgba(127, 138, 230, 0.28)',
  },
  badgeDanger: {
    backgroundColor: 'rgba(229, 115, 115, 0.12)',
    borderColor: 'rgba(229, 115, 115, 0.28)',
  },
  badgeRed: {
    backgroundColor: 'rgba(209, 122, 122, 0.12)',
    borderColor: 'rgba(209, 122, 122, 0.28)',
  },
  badgeGreen: {
    backgroundColor: 'rgba(122, 168, 137, 0.12)',
    borderColor: 'rgba(122, 168, 137, 0.28)',
  },
  badgeTeal: {
    backgroundColor: 'rgba(100, 166, 166, 0.12)',
    borderColor: 'rgba(100, 166, 166, 0.28)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.15,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  stepsBranch: {
    marginLeft: 24,
    marginRight: 14,
    marginBottom: 8,
    paddingLeft: 12,
    borderLeftWidth: 1.5,
    borderLeftColor: colors.sidebarBorder,
    gap: 2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.025)',
  },
  stepRowBorder: {
    marginBottom: 2,
  },
  branchConnector: {
    width: 8,
    height: 1.5,
    backgroundColor: colors.sidebarBorder,
    marginLeft: -18,
    marginRight: 2,
  },
  stepTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
  },
  stepDone: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
});
