import React from 'react';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import ProfileCard from './components/ProfileCard';
import { colors } from './theme';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Layered soft pastel background */}
      <View style={styles.bgOrbIndigo} />
      <View style={styles.bgOrbTeal} />
      <View style={styles.bgOrbSky} />
      <View style={styles.bgRing} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <View style={styles.headerBadge}>
              <View style={styles.headerBadgeDot} />
              <Text style={styles.headerBadgeText}>TEAM DIRECTORY • 3 MEMBERS</Text>
            </View>
            <Text style={styles.title}>Our Team</Text>
            <Text style={styles.subtitle}>
              Creative builders shaping modern cross-platform experiences
            </Text>
          </View>

          <ProfileCard
            name="Ali Mersal"
            role="Data Engineer"
            department="Data & Analytics"
            skills={['Python', 'SQL', 'Pipelines']}
            status="Online"
          />
          <ProfileCard
            name="Sara Ahmed"
            role="Frontend Developer"
            department="Web & Mobile"
            skills={['React Native', 'TypeScript', 'Expo']}
            status="In a meeting"
          />
          <ProfileCard
            name="Omar Hassan"
            role="UI/UX Designer"
            department="Product Design"
            skills={['Figma', 'Design Systems', 'Motion']}
            status="Available"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 24,
    paddingTop: 52,
    paddingBottom: 48,
  },
  inner: {
    width: '100%',
    maxWidth: 580,
    alignSelf: 'center',
  },
  header: {
    marginBottom: 28,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    gap: 8,
    marginBottom: 14,
  },
  headerBadgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  headerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: colors.accent,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  bgOrbIndigo: {
    position: 'absolute',
    top: -120,
    right: -90,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: colors.orbIndigo,
    opacity: 0.85,
  },
  bgOrbTeal: {
    position: 'absolute',
    top: 210,
    left: -130,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.orbTeal,
    opacity: 0.75,
  },
  bgOrbSky: {
    position: 'absolute',
    bottom: -110,
    right: -70,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: colors.orbSky,
    opacity: 0.85,
  },
  bgRing: {
    position: 'absolute',
    top: 50,
    right: -140,
    width: 380,
    height: 380,
    borderRadius: 190,
    borderWidth: 1.5,
    borderColor: colors.borderHighlight,
    opacity: 0.55,
  },
});
