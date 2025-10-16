import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
}

export const TaskCard = ({ task, onPress }: TaskCardProps) => {
  const { colors } = useTheme();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            { color: colors.text },
            task.completed && styles.completedTitle,
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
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
            {task.completed ? 'Completed' : 'Pending'}
          </Text>
        </View>
      </View>

      <Text
        style={[
          styles.description,
          { color: colors.textSecondary },
          task.completed && styles.completedText,
        ]}
        numberOfLines={2}
      >
        {task.description}
      </Text>

      <Text style={[styles.date, { color: colors.textSecondary }]}>
        {formatDate(task.createdAt)}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  completedText: {
    opacity: 0.6,
  },
  date: {
    fontSize: 12,
  },
});

