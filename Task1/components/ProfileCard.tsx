import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface ProfileCardProps {
  name: string;
  role: string;
  department?: string;
  skills?: string[];
  status?: 'Online' | 'Available' | 'In a meeting';
}

// Takes the first letter of the first two words: "Ali Mersal" -> "AM"
function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

function getHandle(name: string): string {
  return `@${name.toLowerCase().replace(/\s+/g, '')}`;
}

function ProfileCard({
  name,
  role,
  department = 'Engineering',
  skills = [],
  status = 'Available',
}: ProfileCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isBusy = status === 'In a meeting';
  const statusColor = isBusy ? colors.statusBusy : colors.statusOnline;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.985,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        {/* Left vertical accent bar */}
        <View style={styles.leftBar}>
          <View style={styles.leftBarTop} />
          <View style={styles.leftBarBottom} />
        </View>

        <View style={styles.cardContent}>
          {/* Top header row: Squircle avatar + Name/Handle + Status pill */}
          <View style={styles.topRow}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(name)}</Text>
              </View>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            </View>

            <View style={styles.identity}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.handle}>{getHandle(name)}</Text>
            </View>

            <View style={styles.statusPill}>
              <View style={[styles.statusPillDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusPillText, { color: statusColor }]}>{status}</Text>
            </View>
          </View>

          {/* Role + Skills chips */}
          <View style={styles.tagsRow}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{role}</Text>
            </View>

            {skills.map((skill) => (
              <View key={skill} style={styles.skillChip}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>

          {/* Footer */}
          <View style={styles.divider} />
          <View style={styles.footer}>
            <Text style={styles.department}>{department}</Text>
            <Text style={styles.actionText}>View Profile →</Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 18,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  leftBar: {
    width: 5,
    flexDirection: 'column',
  },
  leftBarTop: {
    flex: 1,
    backgroundColor: colors.accent,
  },
  leftBarBottom: {
    flex: 1,
    backgroundColor: colors.accentSecondary,
  },
  cardContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1.5,
    borderColor: colors.borderHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.accent,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: 1,
  },
  statusDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
    borderColor: colors.surface,
  },
  identity: {
    flex: 1,
  },
  name: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },
  handle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    gap: 6,
  },
  statusPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  roleBadge: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.borderHighlight,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  roleText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  skillChip: {
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  skillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginTop: 16,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  department: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  actionText: {
    color: colors.accentSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
});

export default ProfileCard;
