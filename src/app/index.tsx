 import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

const STORAGE_KEY = 'my_tasks';

export default function HomeScreen() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveTasks();
    }
  }, [tasks, isLoaded]);

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);

      if (savedTasks !== null) {
        setTasks(JSON.parse(savedTasks));
      }
    } catch (error) {
      console.log('Error loading tasks:', error);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.log('Error saving tasks:', error);
    }
  };

  const addTask = () => {
    if (task.trim() === '') return;

    const newTask = {
      id: Date.now().toString(),
      title: task.trim(),
      completed: false,
    };

    setTasks(previous => [...previous, newTask]);
    setTask('');
  };

  const completeTask = (id: string) => {
    setTasks(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks(previous => previous.filter(item => item.id !== id));

    if (editingId === id) {
      setEditingId(null);
      setTask('');
    }
  };

  const editTask = (item: Task) => {
    setTask(item.title);
    setEditingId(item.id);
  };

  const updateTask = () => {
    if (task.trim() === '' || editingId === null) return;

    setTasks(previous =>
      previous.map(item =>
        item.id === editingId
          ? { ...item, title: task.trim() }
          : item
      )
    );

    setTask('');
    setEditingId(null);
  };

  if (!isLoaded) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading Tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Task Manager</Text>
      <Text style={styles.subtitle}>Manage Your Daily Tasks</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your task"
        value={task}
        onChangeText={setTask}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={editingId ? updateTask : addTask}
      >
        <Text style={styles.buttonText}>
          {editingId ? 'Update Task' : 'Add Task'}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={tasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.task}>
            <TouchableOpacity
              style={styles.taskContent}
              onPress={() => completeTask(item.id)}
            >
              <Text style={item.completed ? styles.completed : styles.taskText}>
                {item.completed ? '✓ ' : '○ '}
                {item.title}
              </Text>
            </TouchableOpacity>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => editTask(item)}
              >
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteTask(item.id)}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Text style={styles.count}>Total Tasks: {tasks.length}</Text>
      <Text style={styles.count}>
        Completed: {tasks.filter(item => item.completed).length}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f6ff',
    padding: 25,
    paddingTop: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1d4ed8',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20,
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  task: {
    backgroundColor: 'white',
    padding: 15,
    marginTop: 12,
    borderRadius: 8,
  },
  taskContent: {
    paddingBottom: 10,
  },
  taskText: {
    fontSize: 16,
  },
  completed: {
    fontSize: 16,
    color: 'green',
    textDecorationLine: 'line-through',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    backgroundColor: '#dbeafe',
    padding: 8,
    borderRadius: 6,
  },
  editText: {
    color: '#1d4ed8',
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
    padding: 8,
    borderRadius: 6,
  },
  deleteText: {
    color: '#dc2626',
    fontWeight: 'bold',
  },
  count: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
  },
});
