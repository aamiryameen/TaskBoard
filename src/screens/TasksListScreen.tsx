import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Task, TaskFilter } from '../types';
import { tasksService } from '../services/api';
import { TaskCard } from '../components/TaskCard';
import { LoadingScreen } from '../components/LoadingScreen';
import { ErrorView } from '../components/ErrorView';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/Button';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';

type TasksListScreenProps = {
  navigation: StackNavigationProp<any>;
};

export const TasksListScreen = ({ navigation }: TasksListScreenProps) => {
  const { colors, toggleTheme, theme } = useTheme();
  const { logout, user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadTasks();
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [filter])
  );

  const loadTasks = async (pageNum: number = 1, append: boolean = false) => {
    try {
      if (!append) {
        setLoading(true);
      }
      setError('');

      const filterParam = filter === 'all' ? undefined : filter;
      const data = await tasksService.getTasks(pageNum, 10, filterParam);

      if (append) {
        setTasks((prev) => [...prev, ...data]);
      } else {
        setTasks(data);
      }

      setHasMore(data.length === 10);
      setPage(pageNum);
    } catch (err: any) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(1);
    setHasMore(true);
    loadTasks(1, false);
  }, [filter]);

  const loadMore = () => {
    if (!loading && hasMore) {
      loadTasks(page + 1, true);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: logout,
        style: 'destructive',
      },
    ]);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={[styles.greeting, { color: colors.text }]}>
       {user?.name}!
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Manage your tasks
        </Text>
      </View>
      <View style={styles.headerButtons}>
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: colors.card }]}
          onPress={toggleTheme}
        >
          <Text style={{ fontSize: 20 }}>{theme === 'light' ? '🌙' : '☀️'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: colors.card }]}
          onPress={handleLogout}
        >
          <Text style={{ fontSize: 20, color: 'red', fontWeight: 'bold'}}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFilters = () => (
    <View style={styles.filters}>
      {(['all', 'pending', 'completed'] as TaskFilter[]).map((f) => (
        <TouchableOpacity
          key={f}
          style={[
            styles.filterButton,
            {
              backgroundColor: filter === f ? colors.primary : colors.card,
              borderColor: colors.border,
            },
          ]}
          onPress={() => {
            setFilter(f);
            setPage(1);
            setHasMore(true);
          }}
        >
          <Text
            style={[
              styles.filterText,
              {
                color: filter === f ? colors.buttonText : colors.text,
              },
            ]}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderAddButton = () => (
    <View style={styles.addButtonContainer}>
      <Button
        title="+ Add New Task"
        onPress={() => navigation.navigate('AddEditTask')}
      />
    </View>
  );

  if (loading && !refreshing && page === 1) {
    return <LoadingScreen />;
  }

  if (error && tasks.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <ErrorView message={error} onRetry={() => loadTasks(1, false)} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        ListHeaderComponent={
          <>
            {renderHeader()}
            {renderFilters()}
            {renderAddButton()}
          </>
        }
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <EmptyState
            message={
              filter === 'all'
                ? 'No tasks yet. Create your first task!'
                : `No ${filter} tasks found.`
            }
          />
        }
        ListFooterComponent={
          loading && page > 1 ? (
            <View style={styles.footer}>
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Loading more...
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
  padding: 10,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  addButtonContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
  },
});

