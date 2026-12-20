import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Button } from './components/Button';
import { fetchGitHubUser, GitHubUser, ApiError } from './services/api';
import { colors, spacing, fontSize, shadows } from './theme';

interface NetworkingScreenProps {
  onBack?: () => void;
}

export default function NetworkingScreen({ onBack }: NetworkingScreenProps) {
  const [userData, setUserData] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUserData = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchGitHubUser(1);
      setUserData(data);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={colors.primary.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      >
        <View style={styles.content}>
          <LinearGradient
            colors={colors.card.gradient}
            locations={[0, 0.35, 0.7, 1]}
            style={styles.card}
          >
            <Text style={styles.title}>GitHub User API</Text>
            <Text style={styles.subtitle}>Networking with Axios</Text>

            {loading && (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={colors.primary.main} />
                <Text style={styles.loadingText}>Loading user data...</Text>
              </View>
            )}

            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorTitle}>Error</Text>
                <Text style={styles.errorMessage}>{error}</Text>
                <Button
                  title="Try Again"
                  onPress={loadUserData}
                  style={styles.retryButton}
                />
              </View>
            )}

            {!loading && !error && userData && (
              <View style={styles.dataContainer}>
                {/* Profile Section - Compact */}
                <View style={styles.profileSection}>
                  <Image 
                    source={{ uri: userData.avatar_url }} 
                    style={styles.avatar}
                  />
                  <View style={styles.profileInfo}>
                    <Text style={styles.profileName}>
                      {userData.name || userData.login}
                    </Text>
                    <Text style={styles.profileUsername}>@{userData.login}</Text>
                  </View>
                </View>

                {/* Stats Grid - Most Important Info */}
                <View style={styles.statsGrid}>
                  <StatCard 
                    icon="📦" 
                    value={userData.public_repos} 
                    label="Repos"
                    color="#3B82F6"
                    onPress={() => Linking.openURL(`${userData.html_url}?tab=repositories`)}
                  />
                  <StatCard 
                    icon="👥" 
                    value={userData.followers} 
                    label="Followers"
                    color="#10B981"
                    onPress={() => Linking.openURL(`${userData.html_url}?tab=followers`)}
                  />
                  <StatCard 
                    icon="➕" 
                    value={userData.following} 
                    label="Following"
                    color="#F59E0B"
                    onPress={() => Linking.openURL(`${userData.html_url}?tab=following`)}
                  />
                </View>

                {/* Key Info - Compact */}
                <View style={styles.compactInfo}>
                  <CompactRow icon="🏢" value={userData.company || 'N/A'} />
                  <CompactRow icon="📍" value={userData.location || 'N/A'} />
                  <CompactRow icon="🆔" value={`ID: ${userData.id}`} />
                </View>
              </View>
            )}

            <View style={styles.buttonContainer}>
              {!loading && !error && (
                <Button
                  title="🔄 Refresh Data"
                  onPress={loadUserData}
                />
              )}
              
              {onBack && (
                <Button
                  title="← Back to Sign Up"
                  onPress={onBack}
                  variant="secondary"
                  style={styles.backButton}
                />
              )}
            </View>
          </LinearGradient>
        </View>
      </LinearGradient>
    </View>
  );
}

// Stat Card Component - Compact with Link
const StatCard: React.FC<{ 
  icon: string; 
  value: number; 
  label: string; 
  color: string;
  onPress?: () => void;
}> = ({
  icon,
  value,
  label,
  color,
  onPress,
}) => {
  const CardContent = (
    <>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </>
  );

  if (onPress) {
    return (
      <Pressable 
        style={({ pressed }) => [
          styles.statCard,
          pressed && styles.statCardPressed
        ]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open ${label}`}
      >
        {CardContent}
      </Pressable>
    );
  }

  return <View style={styles.statCard}>{CardContent}</View>;
};

// Compact Row Component
const CompactRow: React.FC<{ icon: string; value: string }> = ({
  icon,
  value,
}) => (
  <View style={styles.compactRow}>
    <Text style={styles.compactIcon}>{icon}</Text>
    <Text style={styles.compactValue} numberOfLines={1}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    ...shadows.card,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.primary.main,
    textAlign: 'center',
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 11,
    color: colors.neutral.dark,
    textAlign: 'center',
    marginBottom: spacing.md,
    fontWeight: '500',
  },
  centerContainer: {
    alignItems: 'center',
    minHeight: 200,
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.sm,
    color: colors.neutral.dark,
    fontWeight: '500',
  },
  errorContainer: {
    alignItems: 'center',
    minHeight: 200,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  errorTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.error.text,
    marginBottom: spacing.sm,
  },
  errorMessage: {
    fontSize: fontSize.sm,
    color: colors.neutral.dark,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  retryButton: {
    minWidth: 150,
  },
  dataContainer: {
    width: '100%',
    gap: spacing.md,
  },
  
  // Profile Section - Vertical Centered
  profileSection: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.light,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: spacing.xs,
    borderWidth: 2,
    borderColor: colors.primary.main,
  },
  profileInfo: {
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  profileName: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.neutral.darkest,
  },
  profileUsername: {
    fontSize: fontSize.sm - 1,
    color: colors.neutral.dark,
    fontWeight: '500',
    backgroundColor: colors.neutral.lightest,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: spacing.xs,
    overflow: 'hidden',
  },
  
  // Stats Grid - Horizontal
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.neutral.lightest,
    borderRadius: spacing.md,
    padding: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.neutral.light,
  },
  statCardPressed: {
    opacity: 0.7,
    backgroundColor: colors.neutral.light,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  statValue: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: colors.neutral.dark,
    fontWeight: '500',
    textAlign: 'center',
  },
  
  // Compact Info
  compactInfo: {
    gap: spacing.xs,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral.lightest,
    borderRadius: spacing.sm,
    padding: spacing.sm,
  },
  compactIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  compactValue: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.neutral.darkest,
    fontWeight: '500',
  },
  
  // Buttons
  buttonContainer: {
    width: '100%',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  backButton: {
    marginTop: 0,
  },
});
