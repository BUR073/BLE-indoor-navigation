import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/providers/authContext';

export default function HomeScreen() {
  const { user, logout } = useAuth();

  return (
      <View style={styles.container}>
        <Text style={styles.title}>Indoor Navigation</Text>
        <Text style={styles.subtitle}>Signed in as {user?.email ?? 'Unknown user'}</Text>

        <Pressable style={styles.button} onPress={logout}>
          <Text style={styles.buttonText}>Log Out</Text>
        </Pressable>
      </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 15, color: '#475569' },
  button: {
    marginTop: 8,
    backgroundColor: '#0f172a',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});