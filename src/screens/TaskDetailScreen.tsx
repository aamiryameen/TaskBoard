import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Task } from '../types';
import { tasksService } from '../services/api';
import { LoadingScreen } from '../components/LoadingScreen';
import { ErrorView } from '../components/ErrorView';
import { Button } from '../components/Button';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

type TaskDetailScreenProps = {
  navigation: StackNavigationProp<any>;
  route: RouteProp<{ params: { taskId: number } }, 'params'>;
};

export const TaskDetailScreen = ({ navigation, route }: TaskDetailScreenProps) => {
  const { colors } = useTheme();
  const { taskId } = route.params;
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadTask();
  }, [taskId]);

  const loadTask = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await tasksService.getTaskById(taskId);
      setTask(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCompletion = async () => {
    if (!task) return;

    setUpdating(true);
    try {
      const updatedTask = await tasksService.toggleTaskCompletion(
        task.id,
        !task.completed
      );
      setTask(updatedTask);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update task');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await tasksService.deleteTask(taskId);
            navigation.goBack();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to delete task');
          }
        },
      },
    ]);
  };

  const handleEdit = () => {
    navigation.navigate('AddEditTask', { task });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ErrorView message={error || 'Task not found'} onRetry={loadTask} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backButton, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: task.completed
                ? colors.success + '20'
                : colors.primary + '20',
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color: task.completed ? colors.success : colors.primary,
              },
            ]}
          >
            {task.completed ? '✓ Completed' : '○ Pending'}
          </Text>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Description
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {task.description}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Created:
            </Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {formatDate(task.createdAt)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Last Updated:
            </Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {formatDate(task.updatedAt)}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            title={task.completed ? 'Mark as Pending' : 'Mark as Completed'}
            onPress={handleToggleCompletion}
            loading={updating}
            disabled={updating}
            variant="primary"
          />
          <View style={styles.actionRow}>
            <View style={styles.actionButton}>
              <Button title="Edit" onPress={handleEdit} variant="secondary" />
            </View>
            <View style={styles.actionButton}>
              <Button title="Delete" onPress={handleDelete} variant="danger" />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingTop: 60,
  },
  header: {
    marginBottom: 16,
  },
  backButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    lineHeight: 36,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
  },
  actions: {
    marginTop: 8,
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});

