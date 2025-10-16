import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Task } from '../types';
import { tasksService } from '../services/api';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

type AddEditTaskScreenProps = {
  navigation: StackNavigationProp<any>;
  route: RouteProp<{ params?: { task?: Task } }, 'params'>;
};

export const AddEditTaskScreen = ({ navigation, route }: AddEditTaskScreenProps) => {
  const { colors } = useTheme();
  const task = route.params?.task;
  const isEditing = !!task;

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [titleError, setTitleError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {

    setTitleError('');
    setDescriptionError('');

    // Validation
    let hasError = false;

    if (!title.trim()) {
      setTitleError('Title is required');
      hasError = true;
    } else if (title.trim().length < 3) {
      setTitleError('Title must be at least 3 characters');
      hasError = true;
    }

    if (!description.trim()) {
      setDescriptionError('Description is required');
      hasError = true;
    } else if (description.trim().length < 10) {
      setDescriptionError('Description must be at least 10 characters');
      hasError = true;
    }

    if (hasError) return;

    setLoading(true);
    try {
      if (isEditing && task) {
        await tasksService.updateTask(task.id, {
          title: title.trim(),
          description: description.trim(),
        });
        Alert.alert('Success', 'Task updated successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await tasksService.createTask({
          title: title.trim(),
          description: description.trim(),
        });
        Alert.alert('Success', 'Task created successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || `Failed to ${isEditing ? 'update' : 'create'} task`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backButton, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          {isEditing ? 'Edit Task' : 'Create New Task'}
        </Text>

        <View style={styles.form}>
          <Input
            label="Title"
            placeholder="Enter task title"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              setTitleError('');
            }}
            error={titleError}
            autoCapitalize="sentences"
          />

          <Input
            label="Description"
            placeholder="Enter task description"
            value={description}
            onChangeText={(text) => {
              setDescription(text);
              setDescriptionError('');
            }}
            error={descriptionError}
            multiline
            numberOfLines={6}
            style={styles.textArea}
            autoCapitalize="sentences"
          />

          <View style={styles.actions}>
            <Button
              title={isEditing ? 'Update Task' : 'Create Task'}
              onPress={handleSubmit}
              loading={loading}
              disabled={loading}
            />
            <Button
              title="Cancel"
              onPress={() => navigation.goBack()}
              variant="secondary"
              disabled={loading}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  form: {
    flex: 1,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
});

