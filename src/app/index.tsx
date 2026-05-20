import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Button,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function App() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [serverResponse, setServerResponse] = useState(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [userId, setUserId] = useState('');

 const fetchPosts = async () => {
  try {
    setLoadingPosts(true);
    setError('');

    console.log('Fetching posts...');  // <--- add

    const response = await fetch(`${BASE_URL}/posts`);

    console.log('Response status:', response.status);  // <--- add

    if (!response.ok) {
      throw new Error(`Failed to load posts. Status: ${response.status}`);
    }

    const data = await response.json();

    console.log('Received data length:', Array.isArray(data) ? data.length : 'not array'); // <--- add

    setPosts(Array.isArray(data) ? data : []);
  } catch (err:any) {
    console.log('Error in fetchPosts:', err);  // <--- add
    setError(err.message || 'Network error while loading posts.');
  } finally {
    setLoadingPosts(false);
  }
};

  useEffect(() => {
    fetchPosts();
  }, []);

  const createPost = async () => {
    if (!title.trim() || !body.trim() || !userId.trim()) {
      Alert.alert('Validation error', 'Please fill in title, body, and userId.');
      return;
    }

    const numericUserId = Number(userId);
    if (Number.isNaN(numericUserId)) {
      Alert.alert('Validation error', 'userId must be a number.');
      return;
    }

    try {
      setLoadingCreate(true);
      setError('');
      setSuccessMessage('');
      setServerResponse(null);

      const response = await fetch(`${BASE_URL}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          userId: numericUserId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to save post. Status: ${response.status}`);
      }

      const result = await response.json();
      setSuccessMessage('Post saved successfully.');
      setServerResponse(result);
      setTitle('');
      setBody('');
      setUserId('');
    } catch (err: any) {
      setError(err.message || 'Network error while saving post.');
    } finally {
      setLoadingCreate(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.postId}>ID: {item.id}</Text>
      <Text style={styles.postTitle}>Title: {item.title}</Text>
      <Text style={styles.postBody}>Body: {item.body}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Posts from API</Text>

        {loadingPosts && (
          <View style={styles.statusBox}>
            <ActivityIndicator size="large" />
            <Text style={styles.statusText}>Loading posts...</Text>
          </View>
        )}

        {!loadingPosts && error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : null}

        {!loadingPosts && !error && (
          <FlatList
            data={posts}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            scrollEnabled={false}
            ListEmptyComponent={
              <Text style={styles.statusText}>No posts found.</Text>
            }
          />
        )}

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Add new post</Text>

        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
        />

        <TextInput
          style={[styles.input, styles.multiline]}
          value={body}
          onChangeText={setBody}
          placeholder="Body"
          multiline
        />

        <TextInput
          style={styles.input}
          value={userId}
          onChangeText={setUserId}
          placeholder="User ID"
          keyboardType="numeric"
        />

        <Button
          title={loadingCreate ? 'Submitting...' : 'Submit'}
          onPress={createPost}
          disabled={loadingCreate}
        />

        {successMessage ? (
          <Text style={styles.successText}>{successMessage}</Text>
        ) : null}

        {serverResponse ? (
          <View style={styles.responseBox}>
            <Text style={styles.sectionTitle}>Server response</Text>
            <Text style={styles.responseText}>
              {JSON.stringify(serverResponse, null, 2)}
            </Text>
          </View>
        ) : null}

        {!loadingPosts && !loadingCreate && !error && (
          <View style={{ height: 24 }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    padding: 16,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    color: '#111',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  postId: {
    fontWeight: '700',
    marginBottom: 6,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  postBody: {
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 20,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#b00020',
    marginBottom: 12,
    fontWeight: '600',
  },
  successText: {
    color: '#1b7f2a',
    marginTop: 12,
    fontWeight: '600',
  },
  statusBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  statusText: {
    marginTop: 10,
    color: '#444',
  },
  responseBox: {
    marginTop: 16,
    backgroundColor: '#eef6ff',
    padding: 12,
    borderRadius: 10,
  },
  responseText: {
    fontFamily: 'monospace',
    color: '#123',
  },
});

//Aida - 2024-06-20