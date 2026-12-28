import { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CalendarView from '../components/CalendarView';
import TaskDetailsPanel from '../components/TaskDetailsPanel';
import TaskItem from '../components/TaskItem';
import {
  addDaysISO,
  addList,
  addTask,
  deleteList,
  deleteTask,
  formatShortDate,
  getTaskTimeBucket,
  getTasks,
  getTodayISO,
  logout,
  Priority,
  PROTECTED_LISTS,
  Task,
  updateTask,
  useAppDispatch,
  useAppSelector,
} from '../store';
import { colors } from '../theme';
import { LIMITS, validateListName, validateTaskTitle } from '../utils/validation';

type IconName = keyof typeof Ionicons.glyphMap;

type SmartListConfig = {
  name: string;
  icon: IconName;
  color: string;
};

type ToastState = {
  type: 'success' | 'info' | 'confirm';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

type SortMode = 'default' | 'important' | 'priority' | 'dueDate' | 'alpha';

const SMART_LISTS: SmartListConfig[] = [
  { name: 'My Day', icon: 'sunny-outline', color: '#c8cdd8' },
  { name: 'Important', icon: 'star-outline', color: colors.pink },
  { name: 'Planned', icon: 'calendar-outline', color: colors.teal },
  { name: 'Assigned to me', icon: 'person-outline', color: colors.green },
  { name: 'Flagged email', icon: 'flag-outline', color: colors.red },
  { name: 'Active', icon: 'ellipse-outline', color: '#e5b567' },
  { name: 'Completed', icon: 'checkmark-done-outline', color: colors.green },
  { name: 'Tasks', icon: 'home-outline', color: colors.accent },
];

const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Home() {
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const isWide = width >= 680;
  const isExtraWide = width >= 980;

  const { user, tasks, lists, error } = useAppSelector((state) => state.app);
  const [activeList, setActiveList] = useState('Today');
  const [title, setTitle] = useState('');
  const [search, setSearch] = useState('');
  const [newListName, setNewListName] = useState('');
  const [addingList, setAddingList] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [showCalendarView, setShowCalendarView] = useState(false);
  const [calendarDate, setCalendarDate] = useState<string>(getTodayISO());
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [newTaskDueDate, setNewTaskDueDate] = useState<string | undefined>(undefined);
  const [newTaskPriority, setNewTaskPriority] = useState<Priority | undefined>(undefined);
  const [newTaskImportant, setNewTaskImportant] = useState(false);
  const [newTaskAssigned, setNewTaskAssigned] = useState(false);
  const [newTaskFlagged, setNewTaskFlagged] = useState(false);
  const [showComposerCalendar, setShowComposerCalendar] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [resizingSidebar, setResizingSidebar] = useState(false);

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(todayISO, 1);

  // Smooth drag-to-resize for the left sidebar on web/desktop
  useEffect(() => {
    if (!resizingSidebar || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handleMove = (e: MouseEvent) => {
      const clamped = Math.min(420, Math.max(200, e.clientX));
      setSidebarWidth(clamped);
    };
    const handleUp = () => {
      setResizingSidebar(false);
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [resizingSidebar]);

  // Real-time sync: refresh every 5 seconds so changes from other devices appear automatically
  useEffect(() => {
    if (!user) return;
    const load = () => dispatch(getTasks(user.id));
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [dispatch, user]);

  // Auto-dismiss non-confirmation toasts after 3 seconds
  useEffect(() => {
    if (!toast || toast.type === 'confirm') return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!user) return null;

  const selectedTask = selectedTaskId
    ? tasks.find((t) => t.id === selectedTaskId) ?? null
    : null;

  const isSmartList = SMART_LISTS.some((s) => s.name === activeList);
  const isProtectedList = PROTECTED_LISTS.includes(activeList);
  const isReadOnlyList = !showCalendarView && isProtectedList;
  const isDeletableList = !isSmartList && !isProtectedList;
  const smartConfig = SMART_LISTS.find((s) => s.name === activeList);
  const headerColor = smartConfig ? smartConfig.color : colors.accent;

  const matchesActiveList = (t: Task) => {
    if (showCalendarView) return t.dueDate === calendarDate;
    if (activeList === 'My Day') return t.list === 'My Day' || t.dueDate === todayISO;
    if (activeList === 'Important') return Boolean(t.important);
    if (activeList === 'Planned') return Boolean(t.dueDate);
    if (activeList === 'Assigned to me')
      return Boolean(t.assignedToMe) || t.list === 'Assigned to me';
    if (activeList === 'Flagged email')
      return Boolean(t.flagged) || t.list === 'Flagged email';
    if (activeList === 'Active') return !t.done;
    if (activeList === 'Completed') return t.done;
    if (activeList === 'Tasks') return true;
    if (activeList === 'Today' || activeList === 'Yesterday' || activeList === 'History') {
      const bucket = getTaskTimeBucket(t);
      const isTimeList =
        t.list === 'Today' || t.list === 'Yesterday' || t.list === 'History' || t.list === 'Hello';
      return isTimeList ? bucket === activeList : t.list === activeList;
    }
    return t.list === activeList;
  };

  const listTasks = tasks.filter(matchesActiveList);
  const doneCountInList = listTasks.filter((t) => t.done).length;
  const totalCountInList = listTasks.length;
  const progressPct =
    totalCountInList > 0 ? Math.round((doneCountInList / totalCountInList) * 100) : 0;

  const baseTasks = listTasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.trim().toLowerCase());
    if (!matchesSearch) return false;
    if (hideCompleted && t.done) return false;
    return true;
  });

  const filteredTasks = [...baseTasks].sort((a, b) => {
    if (sortMode === 'important') {
      return Number(b.important) - Number(a.important);
    }
    if (sortMode === 'priority') {
      const ra = a.priority ? PRIORITY_RANK[a.priority] : 0;
      const rb = b.priority ? PRIORITY_RANK[b.priority] : 0;
      return rb - ra;
    }
    if (sortMode === 'dueDate' || activeList === 'Planned') {
      const da = a.dueDate || '9999-12-31';
      const db = b.dueDate || '9999-12-31';
      return da.localeCompare(db);
    }
    if (sortMode === 'alpha') {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  const completedInList = listTasks.filter((t) => t.done);

  const getCount = (name: string) => {
    if (name === 'My Day') {
      return tasks.filter((t) => (t.list === 'My Day' || t.dueDate === todayISO) && !t.done)
        .length;
    }
    if (name === 'Important') return tasks.filter((t) => Boolean(t.important) && !t.done).length;
    if (name === 'Planned') return tasks.filter((t) => Boolean(t.dueDate) && !t.done).length;
    if (name === 'Assigned to me') {
      return tasks.filter((t) => (Boolean(t.assignedToMe) || t.list === 'Assigned to me') && !t.done)
        .length;
    }
    if (name === 'Flagged email') {
      return tasks.filter((t) => (Boolean(t.flagged) || t.list === 'Flagged email') && !t.done)
        .length;
    }
    if (name === 'Active') return tasks.filter((t) => !t.done).length;
    if (name === 'Completed') return tasks.filter((t) => t.done).length;
    if (name === 'Tasks') return tasks.length;
    if (name === 'Today' || name === 'Yesterday' || name === 'History') {
      return tasks.filter((t) => {
        const isTimeList =
          t.list === 'Today' || t.list === 'Yesterday' || t.list === 'History' || t.list === 'Hello';
        return (isTimeList ? getTaskTimeBucket(t) === name : t.list === name) && !t.done;
      }).length;
    }
    return tasks.filter((t) => t.list === name && !t.done).length;
  };

  const handleSelectList = (name: string) => {
    setActiveList(name);
    setShowSidebar(false);
    setShowMenu(false);
    if (name === 'Planned') {
      setShowCalendarView(true);
    } else {
      setShowCalendarView(false);
    }
  };

  const handleAddTask = () => {
    if (isReadOnlyList) {
      setToast({
        type: 'info',
        message: `${activeList} is read-only. Past tasks move here automatically.`,
      });
      return;
    }
    const check = validateTaskTitle(title);
    if (!check.valid) {
      setToast({ type: 'info', message: check.error! });
      return;
    }
    const dueDate =
      newTaskDueDate ??
      (showCalendarView
        ? calendarDate
        : activeList === 'My Day' || activeList === 'Planned'
          ? todayISO
          : undefined);

    dispatch(
      addTask({
        userId: user.id,
        title: check.value,
        list: isSmartList ? 'Today' : activeList,
        done: activeList === 'Completed',
        important: newTaskImportant || activeList === 'Important',
        assignedToMe: newTaskAssigned || activeList === 'Assigned to me',
        flagged: newTaskFlagged || activeList === 'Flagged email',
        priority: newTaskPriority,
        dueDate,
      })
    );
    setTitle('');
    setNewTaskDueDate(undefined);
    setNewTaskPriority(undefined);
    setNewTaskImportant(false);
    setNewTaskAssigned(false);
    setNewTaskFlagged(false);
    setShowComposerCalendar(false);
    setComposerExpanded(false);
    setToast({
      type: 'success',
      message: dueDate
        ? `Added "${check.value}" for ${formatShortDate(dueDate)}`
        : `Added "${check.value}"`,
    });
  };

  const handleAddList = () => {
    const check = validateListName(newListName, lists);
    if (!check.valid) {
      setToast({ type: 'info', message: check.error! });
      return;
    }
    dispatch(addList(check.value));
    setActiveList(check.value);
    setShowSidebar(false);
    setShowCalendarView(false);
    setToast({ type: 'success', message: `Created list "${check.value}"` });
    setNewListName('');
    setAddingList(false);
  };

  const handleSync = async () => {
    const result = await dispatch(getTasks(user.id));
    if (getTasks.fulfilled.match(result)) {
      setToast({
        type: 'info',
        message: `Synced ${result.payload.length} task(s) from server`,
      });
    }
  };

  const handleToggleDone = (task: Task, nextDone: boolean) => {
    if (nextDone) {
      setToast({
        type: 'success',
        message: `Completed "${task.title}"`,
        actionLabel: 'Undo',
        onAction: () => {
          dispatch(updateTask({ id: task.id, done: false }));
          setToast({ type: 'info', message: `Restored "${task.title}"` });
        },
      });
    } else {
      setToast({ type: 'info', message: `Marked "${task.title}" as active` });
    }
  };

  const handleToggleImportant = (task: Task, nextImportant: boolean) => {
    setToast({
      type: 'info',
      message: nextImportant
        ? `Starred "${task.title}" as important`
        : `Removed star from "${task.title}"`,
    });
  };

  const handleOpenInfo = (task: Task) => {
    setSelectedTaskId((prev) => (prev === task.id ? null : task.id));
  };

  const handleRequestDeleteTask = (task: Task) => {
    setToast({
      type: 'confirm',
      message: `Delete task "${task.title}"?`,
      actionLabel: 'Delete',
      onAction: () => {
        if (selectedTaskId === task.id) setSelectedTaskId(null);
        dispatch(deleteTask(task.id));
        setToast({ type: 'success', message: `Deleted "${task.title}"` });
      },
    });
  };

  const handleRequestClearCompleted = () => {
    setShowMenu(false);
    if (completedInList.length === 0) {
      setToast({ type: 'info', message: 'No completed tasks to clear' });
      return;
    }
    const itemsToDelete = [...completedInList];
    setToast({
      type: 'confirm',
      message: `Delete ${itemsToDelete.length} completed task(s)?`,
      actionLabel: 'Delete all',
      onAction: () => {
        itemsToDelete.forEach((task) => {
          if (selectedTaskId === task.id) setSelectedTaskId(null);
          dispatch(deleteTask(task.id));
        });
        setToast({
          type: 'success',
          message: `Cleared ${itemsToDelete.length} completed task(s)`,
        });
      },
    });
  };

  const handleRequestDeleteCurrentList = () => {
    setShowMenu(false);
    if (!isDeletableList) return;
    const oldName = activeList;
    setToast({
      type: 'confirm',
      message: `Are you sure you want to delete list "${oldName}"?`,
      actionLabel: 'Delete',
      onAction: () => {
        const remaining = lists.filter((l) => l !== oldName);
        dispatch(deleteList(oldName));
        setActiveList(remaining[0] ?? 'Tasks');
        setToast({ type: 'success', message: `Deleted list "${oldName}"` });
      },
    });
  };

  const toastIcon: IconName =
    toast?.type === 'confirm'
      ? 'warning-outline'
      : toast?.type === 'success'
        ? 'checkmark-circle'
        : 'information-circle-outline';

  const toastColor =
    toast?.type === 'confirm'
      ? colors.danger
      : toast?.type === 'success'
        ? colors.green
        : colors.accent;

  const renderSidebar = () => (
    <View
      style={[
        styles.sidebar,
        isWide ? { width: sidebarWidth } : styles.sidebarMobile,
      ]}
    >
      {/* User Profile */}
      <View style={styles.profileRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName} numberOfLines={1}>
            {user.name}
          </Text>
          <Text style={styles.profileEmail} numberOfLines={1}>
            {user.email}
          </Text>
        </View>
        <Pressable
          onPress={() => dispatch(logout())}
          hitSlop={8}
          accessibilityLabel="Log out"
          style={styles.logoutIconBtn}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.muted} />
        </Pressable>
        {!isWide && (
          <Pressable onPress={() => setShowSidebar(false)} hitSlop={8}>
            <Ionicons name="close" size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={16} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
        />
        {!!search && (
          <Pressable onPress={() => setSearch('')} hitSlop={6}>
            <Ionicons name="close-circle" size={15} color={colors.subtle} />
          </Pressable>
        )}
      </View>

      {/* Scrollable Navigation Lists */}
      <ScrollView style={styles.navScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.navSection}>
          {SMART_LISTS.map((item) => {
            const active = activeList === item.name && !showCalendarView;
            const activePlanned = item.name === 'Planned' && showCalendarView;
            const count = getCount(item.name);
            return (
              <Pressable
                key={item.name}
                style={({ pressed }) => [
                  styles.navItem,
                  (active || activePlanned) && styles.navItemActive,
                  pressed && !active && !activePlanned && styles.navItemPressed,
                ]}
                onPress={() => handleSelectList(item.name)}
              >
                <Ionicons name={item.icon} size={18} color={item.color} />
                <Text style={styles.navLabel} numberOfLines={1}>
                  {item.name}
                </Text>
                {count > 0 && <Text style={styles.navCount}>{count}</Text>}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.navDivider} />

        <View style={styles.navSection}>
          {lists.map((name) => {
            const active = activeList === name && !showCalendarView;
            const count = getCount(name);
            return (
              <Pressable
                key={name}
                style={({ pressed }) => [
                  styles.navItem,
                  active && styles.navItemActive,
                  pressed && !active && styles.navItemPressed,
                ]}
                onPress={() => handleSelectList(name)}
              >
                <Ionicons name="list-outline" size={18} color={colors.accent} />
                <Text style={styles.navLabel} numberOfLines={1}>
                  {name}
                </Text>
                {count > 0 && <Text style={styles.navCount}>{count}</Text>}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* New List Footer */}
      <View style={styles.sidebarFooter}>
        {addingList ? (
          <View style={styles.newListInputRow}>
            <Ionicons name="list-outline" size={16} color={colors.accent} />
            <TextInput
              style={styles.newListInput}
              placeholder="New list name..."
              placeholderTextColor={colors.subtle}
              value={newListName}
              maxLength={LIMITS.LIST_NAME_MAX}
              onChangeText={setNewListName}
              onSubmitEditing={handleAddList}
              autoFocus
            />
            <Pressable onPress={handleAddList} hitSlop={6} accessibilityLabel="Save list">
              <Ionicons name="checkmark" size={18} color={colors.green} />
            </Pressable>
          </View>
        ) : (
          <>
            <Pressable style={styles.newListButton} onPress={() => setAddingList(true)}>
              <Ionicons name="add" size={20} color={colors.muted} />
              <Text style={styles.newListText}>New List</Text>
            </Pressable>

            <Pressable
              onPress={() => setAddingList(true)}
              hitSlop={8}
              accessibilityLabel="Create new list"
            >
              <Ionicons name="folder-open-outline" size={18} color={colors.muted} />
            </Pressable>
          </>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      {isWide && (
        <View style={styles.sidebarShell}>
          {renderSidebar()}
          <Pressable
            accessibilityLabel="Resize sidebar"
            style={[
              styles.resizeHandle,
              resizingSidebar && styles.resizeHandleActive,
            ]}
            onPressIn={() => setResizingSidebar(true)}
            {...(Platform.OS === 'web'
              ? {
                  // @ts-ignore web-only event prop for double-click reset
                  onDoubleClick: () => setSidebarWidth(256),
                }
              : {})}
          />
        </View>
      )}

      {/* Mobile Sidebar Overlay */}
      {!isWide && showSidebar && (
        <View style={styles.drawerOverlay}>
          {renderSidebar()}
          <Pressable style={styles.drawerBackdrop} onPress={() => setShowSidebar(false)} />
        </View>
      )}

      {/* Main Content Area */}
      <KeyboardAvoidingView
        style={styles.main}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Dismiss menu popover when tapping outside */}
        {showMenu && (
          <Pressable style={styles.menuBackdrop} onPress={() => setShowMenu(false)} />
        )}

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {!isWide && (
              <Pressable
                style={styles.iconBtn}
                onPress={() => setShowSidebar(true)}
                hitSlop={8}
              >
                <Ionicons name="menu" size={20} color={colors.text} />
              </Pressable>
            )}
            <Text style={[styles.headerTitle, { color: showCalendarView ? colors.teal : headerColor }]} numberOfLines={1}>
              {showCalendarView ? `Calendar · ${formatShortDate(calendarDate)}` : activeList}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={[styles.iconBtn, showCalendarView && styles.iconBtnActive]}
              onPress={() => setShowCalendarView((prev) => !prev)}
              accessibilityLabel="Toggle calendar view"
            >
              <Ionicons
                name={showCalendarView ? 'list-outline' : 'calendar-outline'}
                size={17}
                color={showCalendarView ? colors.accent : colors.teal}
              />
            </Pressable>

            <Pressable
              style={styles.iconBtn}
              onPress={handleSync}
              accessibilityLabel="Sync tasks with server"
            >
              <Ionicons name="sync-outline" size={17} color={colors.accent} />
            </Pressable>

            <View style={styles.menuAnchor}>
              <Pressable
                style={styles.iconBtn}
                onPress={() => setShowMenu((prev) => !prev)}
                accessibilityLabel="List options"
              >
                <Ionicons name="ellipsis-horizontal" size={17} color={colors.muted} />
              </Pressable>

              {showMenu && (
                <View style={styles.menuPopover}>
                  <Pressable
                    style={styles.menuItem}
                    onPress={() => {
                      setHideCompleted((prev) => !prev);
                      setShowMenu(false);
                    }}
                  >
                    <Ionicons
                      name={hideCompleted ? 'eye-outline' : 'eye-off-outline'}
                      size={16}
                      color={colors.text}
                    />
                    <Text style={styles.menuText}>
                      {hideCompleted ? 'Show completed' : 'Hide completed'}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.menuItem}
                    onPress={() => {
                      setSortMode((prev) => (prev === 'important' ? 'default' : 'important'));
                      setShowMenu(false);
                    }}
                  >
                    <Ionicons name="star-outline" size={16} color={colors.pink} />
                    <Text style={styles.menuText}>
                      {sortMode === 'important' ? 'Default order' : 'Sort by important'}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.menuItem}
                    onPress={() => {
                      setSortMode((prev) => (prev === 'priority' ? 'default' : 'priority'));
                      setShowMenu(false);
                    }}
                  >
                    <Ionicons name="flag-outline" size={16} color={colors.danger} />
                    <Text style={styles.menuText}>
                      {sortMode === 'priority' ? 'Default order' : 'Sort by priority'}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.menuItem}
                    onPress={() => {
                      setSortMode((prev) => (prev === 'dueDate' ? 'default' : 'dueDate'));
                      setShowMenu(false);
                    }}
                  >
                    <Ionicons name="calendar-outline" size={16} color={colors.teal} />
                    <Text style={styles.menuText}>
                      {sortMode === 'dueDate' ? 'Default order' : 'Sort by due date'}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.menuItem}
                    onPress={() => {
                      setSortMode((prev) => (prev === 'alpha' ? 'default' : 'alpha'));
                      setShowMenu(false);
                    }}
                  >
                    <Ionicons name="text-outline" size={16} color={colors.muted} />
                    <Text style={styles.menuText}>
                      {sortMode === 'alpha' ? 'Default order' : 'Sort A → Z'}
                    </Text>
                  </Pressable>

                  <Pressable style={styles.menuItem} onPress={handleRequestClearCompleted}>
                    <Ionicons name="checkmark-done-outline" size={16} color={colors.muted} />
                    <Text style={styles.menuText}>Clear completed</Text>
                  </Pressable>

                  <Pressable
                    style={styles.menuItem}
                    onPress={() => {
                      setShowMenu(false);
                      handleSync();
                    }}
                  >
                    <Ionicons name="refresh-outline" size={16} color={colors.accent} />
                    <Text style={styles.menuText}>Refresh now</Text>
                  </Pressable>

                  {isDeletableList && (
                    <Pressable style={styles.menuItem} onPress={handleRequestDeleteCurrentList}>
                      <Ionicons name="trash-outline" size={16} color={colors.danger} />
                      <Text style={[styles.menuText, { color: colors.danger }]}>Delete list</Text>
                    </Pressable>
                  )}

                  <View style={styles.menuDivider} />

                  <Pressable
                    style={styles.menuItem}
                    onPress={() => {
                      setShowMenu(false);
                      dispatch(logout());
                    }}
                  >
                    <Ionicons name="log-out-outline" size={16} color={colors.danger} />
                    <Text style={[styles.menuText, { color: colors.danger }]}>Log out</Text>
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Completion Progress Bar */}
        {totalCountInList > 0 && (
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {doneCountInList}/{totalCountInList} done ({progressPct}%)
            </Text>
          </View>
        )}

        {!!error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Monthly Calendar View */}
        {showCalendarView && (
          <CalendarView
            selectedDate={calendarDate}
            onSelectDate={(iso) => setCalendarDate(iso)}
            tasks={tasks}
          />
        )}

        {/* Task List */}
        <FlatList
          style={styles.taskList}
          contentContainerStyle={styles.taskListContent}
          showsVerticalScrollIndicator={false}
          data={filteredTasks}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TaskItem
              task={item}
              selected={selectedTaskId === item.id}
              onToggleDone={handleToggleDone}
              onToggleImportant={handleToggleImportant}
              onToggleStep={(_t, stepTitle, nextDone) =>
                setToast({
                  type: nextDone ? 'success' : 'info',
                  message: nextDone
                    ? `Completed step "${stepTitle}"`
                    : `Reopened step "${stepTitle}"`,
                })
              }
              onOpenInfo={handleOpenInfo}
              onRequestDelete={handleRequestDeleteTask}
            />
          )}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name={
                  showCalendarView
                    ? 'calendar-outline'
                    : isSmartList && smartConfig
                      ? smartConfig.icon
                      : 'checkmark-done-outline'
                }
                size={36}
                color={colors.subtle}
              />
              <Text style={styles.emptyTitle}>
                {showCalendarView
                  ? `No tasks for ${formatShortDate(calendarDate)}`
                  : 'No tasks here'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {search ? 'Try a different search term.' : 'Add a task below to get started.'}
              </Text>
            </View>
          }
        />

        {/* Floating Toast (Success / Info / Delete Confirmation) */}
        {toast && (
          <View
            style={[
              styles.toastContainer,
              toast.type === 'confirm' && styles.toastConfirm,
              toast.type === 'success' && styles.toastSuccess,
              toast.type === 'info' && styles.toastInfo,
            ]}
          >
            <View style={styles.toastLeft}>
              <Ionicons name={toastIcon} size={18} color={toastColor} />
              <Text style={styles.toastMessage} numberOfLines={2}>
                {toast.message}
              </Text>
            </View>

            <View style={styles.toastActions}>
              {toast.type === 'confirm' && (
                <Pressable style={styles.toastCancelBtn} onPress={() => setToast(null)}>
                  <Text style={styles.toastCancelText}>Cancel</Text>
                </Pressable>
              )}

              {toast.actionLabel && toast.onAction && (
                <Pressable
                  style={[
                    styles.toastActionBtn,
                    toast.type === 'confirm' ? styles.toastDeleteBtn : styles.toastUndoBtn,
                  ]}
                  onPress={toast.onAction}
                >
                  <Text
                    style={[
                      styles.toastActionText,
                      toast.type === 'confirm' ? styles.toastDeleteText : styles.toastUndoText,
                    ]}
                  >
                    {toast.actionLabel}
                  </Text>
                </Pressable>
              )}

              {toast.type !== 'confirm' && (
                <Pressable onPress={() => setToast(null)} hitSlop={8}>
                  <Ionicons name="close" size={16} color={colors.muted} />
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Pinned Add Task Bar (or Read-Only Notice for Yesterday / History) */}
        {isReadOnlyList ? (
          <View style={styles.readOnlyBar}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.muted} />
            <Text style={styles.readOnlyText}>
              {activeList === 'Yesterday'
                ? 'Yesterday is read-only — tasks from 24h ago appear here automatically.'
                : 'History is read-only — tasks older than 48h are archived here automatically.'}
            </Text>
          </View>
        ) : (
          <View style={[styles.addCard, composerExpanded && styles.addCardFocused]}>
            {showComposerCalendar && (
              <CalendarView
                compact
                selectedDate={newTaskDueDate}
                onSelectDate={(iso) => {
                  setNewTaskDueDate((prev) => (prev === iso ? undefined : iso));
                  setShowComposerCalendar(false);
                }}
                tasks={tasks}
              />
            )}

            <View style={styles.addBar}>
              <Pressable onPress={handleAddTask} hitSlop={8} accessibilityLabel="Add task">
                <Ionicons name="add" size={22} color={colors.accent} />
              </Pressable>
              <TextInput
                style={styles.addInput}
                placeholder={
                  showCalendarView
                    ? `Add a Task for ${formatShortDate(calendarDate)}`
                    : 'Add a Task'
                }
                placeholderTextColor={colors.accent}
                value={title}
                maxLength={LIMITS.TASK_TITLE_MAX}
                onFocus={() => setComposerExpanded(true)}
                onBlur={() => {
                  if (!title.trim() && !showComposerCalendar) {
                    setComposerExpanded(false);
                  }
                }}
                onChangeText={(text) => {
                  setTitle(text);
                  if (!composerExpanded) setComposerExpanded(true);
                }}
                onSubmitEditing={handleAddTask}
                returnKeyType="done"
              />
              {composerExpanded && title.trim().length > 0 && (
                <Pressable style={styles.addSubmitBtn} onPress={handleAddTask}>
                  <Text style={styles.addSubmitText}>Add</Text>
                </Pressable>
              )}
            </View>

            {/* Quick Options Toolbar (appears when adding a task; tap again to toggle off) */}
            {(composerExpanded || title.length > 0) && (
              <View style={styles.composerToolbar}>
                <Pressable
                  style={[
                    styles.toolChip,
                    newTaskDueDate === todayISO && styles.toolChipActive,
                  ]}
                  onPress={() =>
                    setNewTaskDueDate((prev) => (prev === todayISO ? undefined : todayISO))
                  }
                >
                  <Ionicons
                    name="sunny-outline"
                    size={13}
                    color={newTaskDueDate === todayISO ? colors.accent : colors.muted}
                  />
                  <Text
                    style={[
                      styles.toolChipText,
                      newTaskDueDate === todayISO && styles.toolChipTextActive,
                    ]}
                  >
                    Today
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.toolChip,
                    newTaskDueDate === tomorrowISO && styles.toolChipActive,
                  ]}
                  onPress={() =>
                    setNewTaskDueDate((prev) => (prev === tomorrowISO ? undefined : tomorrowISO))
                  }
                >
                  <Text
                    style={[
                      styles.toolChipText,
                      newTaskDueDate === tomorrowISO && styles.toolChipTextActive,
                    ]}
                  >
                    Tomorrow
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.toolChip,
                    (showComposerCalendar ||
                      (newTaskDueDate &&
                        newTaskDueDate !== todayISO &&
                        newTaskDueDate !== tomorrowISO)) &&
                      styles.toolChipActive,
                  ]}
                  onPress={() => setShowComposerCalendar((prev) => !prev)}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={13}
                    color={showComposerCalendar ? colors.accent : colors.teal}
                  />
                  <Text
                    style={[
                      styles.toolChipText,
                      showComposerCalendar && styles.toolChipTextActive,
                    ]}
                  >
                    {newTaskDueDate &&
                    newTaskDueDate !== todayISO &&
                    newTaskDueDate !== tomorrowISO
                      ? formatShortDate(newTaskDueDate)
                      : 'Date'}
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.toolChip,
                    newTaskPriority === 'high' && {
                      borderColor: colors.danger,
                      backgroundColor: 'rgba(229, 115, 115, 0.14)',
                    },
                  ]}
                  onPress={() =>
                    setNewTaskPriority((prev) =>
                      prev === 'high' ? undefined : prev === 'medium' ? 'high' : 'medium'
                    )
                  }
                >
                  <Ionicons
                    name="flag-outline"
                    size={13}
                    color={
                      newTaskPriority === 'high'
                        ? colors.danger
                        : newTaskPriority === 'medium'
                          ? colors.accent
                          : colors.muted
                    }
                  />
                  <Text
                    style={[
                      styles.toolChipText,
                      newTaskPriority === 'high' && { color: colors.danger },
                      newTaskPriority === 'medium' && { color: colors.accent },
                    ]}
                  >
                    {newTaskPriority
                      ? newTaskPriority[0].toUpperCase() + newTaskPriority.slice(1)
                      : 'Priority'}
                  </Text>
                </Pressable>

                <Pressable
                  style={[styles.toolChip, newTaskImportant && styles.toolChipActivePink]}
                  onPress={() => setNewTaskImportant((prev) => !prev)}
                >
                  <Ionicons
                    name={newTaskImportant ? 'star' : 'star-outline'}
                    size={13}
                    color={newTaskImportant ? colors.pink : colors.muted}
                  />
                </Pressable>

                <Pressable
                  style={[styles.toolChip, newTaskAssigned && styles.toolChipActiveGreen]}
                  onPress={() => setNewTaskAssigned((prev) => !prev)}
                >
                  <Ionicons
                    name="person-outline"
                    size={13}
                    color={newTaskAssigned ? colors.green : colors.muted}
                  />
                </Pressable>

                <Pressable
                  style={[styles.toolChip, newTaskFlagged && styles.toolChipActiveRed]}
                  onPress={() => setNewTaskFlagged((prev) => !prev)}
                >
                  <Ionicons
                    name="mail-outline"
                    size={13}
                    color={newTaskFlagged ? colors.red : colors.muted}
                  />
                </Pressable>
              </View>
            )}
          </View>
        )}
      </KeyboardAvoidingView>

      {/* Task Info Side Panel (Docked on extra-wide screens) */}
      {isExtraWide && selectedTask && (
        <TaskDetailsPanel
          task={selectedTask}
          lists={lists}
          allTasks={tasks}
          onRequestDelete={handleRequestDeleteTask}
          onNotify={(message, type = 'info') => setToast({ type, message })}
        />
      )}

      {/* Task Info Overlay (On narrower screens) */}
      {!isExtraWide && selectedTask && (
        <View style={styles.infoOverlay}>
          <Pressable style={styles.drawerBackdrop} onPress={() => setSelectedTaskId(null)} />
          <TaskDetailsPanel
            task={selectedTask}
            lists={lists}
            allTasks={tasks}
            onRequestDelete={handleRequestDeleteTask}
            onNotify={(message, type = 'info') => setToast({ type, message })}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.bg,
  },
  sidebarShell: {
    flexDirection: 'row',
    position: 'relative',
  },
  sidebar: {
    width: 256,
    backgroundColor: colors.sidebar,
    borderRightWidth: 1,
    borderRightColor: colors.sidebarBorder,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 10,
  },
  resizeHandle: {
    position: 'absolute',
    top: 0,
    right: -3,
    bottom: 0,
    width: 7,
    zIndex: 25,
    backgroundColor: 'transparent',
    ...(Platform.OS === 'web' ? ({ cursor: 'col-resize' } as object) : {}),
  },
  resizeHandleActive: {
    backgroundColor: 'rgba(127, 138, 230, 0.55)',
  },
  sidebarMobile: {
    width: 260,
    height: '100%',
    zIndex: 20,
  },
  drawerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    zIndex: 30,
  },
  infoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    zIndex: 80,
  },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
    marginBottom: 14,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  profileEmail: {
    color: colors.muted,
    fontSize: 12,
  },
  logoutIconBtn: {
    padding: 4,
    borderRadius: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.searchBg,
    borderWidth: 1,
    borderColor: colors.searchBorder,
    borderRadius: 6,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    paddingVertical: 7,
  },
  navScroll: {
    flex: 1,
  },
  navSection: {
    gap: 2,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  navItemActive: {
    backgroundColor: colors.sidebarActive,
  },
  navItemPressed: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  navLabel: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
  },
  navCount: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  navDivider: {
    height: 1,
    backgroundColor: colors.sidebarBorder,
    marginVertical: 10,
    marginHorizontal: 6,
  },
  sidebarFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderTopColor: colors.sidebarBorder,
  },
  newListButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    paddingVertical: 4,
  },
  newListText: {
    color: colors.muted,
    fontSize: 14,
  },
  newListInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  newListInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent,
  },
  main: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 18,
  },
  menuBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    zIndex: 50,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    flexShrink: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 34,
    height: 30,
    borderRadius: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  menuAnchor: {
    position: 'relative',
    zIndex: 60,
  },
  menuPopover: {
    position: 'absolute',
    top: 36,
    right: 0,
    minWidth: 190,
    backgroundColor: colors.sidebar,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.sidebarBorder,
    paddingVertical: 4,
    zIndex: 60,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  menuText: {
    color: colors.text,
    fontSize: 13,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.sidebarBorder,
    marginVertical: 2,
  },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  progressText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(229, 115, 115, 0.12)',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
  },
  taskList: {
    flex: 1,
    marginBottom: 14,
  },
  taskListContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 6,
  },
  emptyTitle: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },
  emptySubtitle: {
    color: colors.subtle,
    fontSize: 13,
  },
  toastContainer: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 84,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.sidebar,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    zIndex: 70,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  toastSuccess: {
    borderColor: 'rgba(122, 168, 137, 0.55)',
  },
  toastInfo: {
    borderColor: 'rgba(127, 138, 230, 0.5)',
  },
  toastConfirm: {
    borderColor: 'rgba(229, 115, 115, 0.65)',
  },
  toastLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toastMessage: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  toastActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toastCancelBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  toastCancelText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  toastActionBtn: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  toastUndoBtn: {
    backgroundColor: colors.accentSoft,
  },
  toastDeleteBtn: {
    backgroundColor: colors.danger,
  },
  toastActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  toastUndoText: {
    color: colors.accent,
  },
  toastDeleteText: {
    color: '#ffffff',
  },
  readOnlyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.sidebar,
    borderWidth: 1,
    borderColor: colors.sidebarBorder,
    borderRadius: 6,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  readOnlyText: {
    color: colors.muted,
    fontSize: 13,
  },
  addCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 10,
    overflow: 'hidden',
  },
  addCardFocused: {
    borderColor: colors.accent,
    backgroundColor: '#2c2d35',
  },
  addBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
  },
  addSubmitBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  addSubmitText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  composerToolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
    backgroundColor: colors.sidebar,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  toolChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  toolChipActivePink: {
    borderColor: colors.pink,
    backgroundColor: 'rgba(209, 146, 159, 0.16)',
  },
  toolChipActiveGreen: {
    borderColor: colors.green,
    backgroundColor: 'rgba(122, 168, 137, 0.16)',
  },
  toolChipActiveRed: {
    borderColor: colors.red,
    backgroundColor: 'rgba(209, 122, 122, 0.16)',
  },
  toolChipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  toolChipTextActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  addInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: 13,
  },
});
