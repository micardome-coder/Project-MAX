import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LanguageCard } from '../components/LanguageCard';
import { languages } from '../data/languages';
import { StorageService } from '../utils/storage';
import { UserProgress, Language } from '../types';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const [progress, settings, streak] = await Promise.all([
        StorageService.getUserProgress(),
        StorageService.getAppSettings(),
        StorageService.getDailyStreak()
      ]);
      
      setUserProgress(progress);
      setIsDarkMode(settings.isDarkMode);
      setDailyStreak(streak);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const getProgressForLanguage = (languageId: string) => {
    const progress = userProgress.find(p => p.languageId === languageId);
    return {
      wordsLearned: progress?.wordsLearned || 0,
      totalWords: languages.find(l => l.id === languageId)?.words.length || 10
    };
  };

  const handleLanguagePress = (language: Language) => {
    navigation.navigate('LanguageDetail', { language });
  };

  const toggleDarkMode = async () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    
    try {
      const settings = await StorageService.getAppSettings();
      await StorageService.saveAppSettings({
        ...settings,
        isDarkMode: newDarkMode
      });
    } catch (error) {
      console.error('Error saving dark mode setting:', error);
    }
  };

  const renderLanguageCard = ({ item }: { item: Language }) => {
    const progress = getProgressForLanguage(item.id);
    
    return (
      <LanguageCard
        language={item}
        onPress={() => handleLanguagePress(item)}
        wordsLearned={progress.wordsLearned}
        totalWords={progress.totalWords}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.darkContainer]}>
      <LinearGradient
        colors={isDarkMode ? ['#1a1a1a', '#2d2d2d'] : ['#667eea', '#764ba2']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.title}>Polyglot SA</Text>
            <Text style={styles.subtitle}>Learn South African Languages</Text>
          </View>
          <TouchableOpacity onPress={toggleDarkMode} style={styles.darkModeButton}>
            <Ionicons 
              name={isDarkMode ? 'sunny' : 'moon'} 
              size={24} 
              color="white" 
            />
          </TouchableOpacity>
        </View>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{dailyStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {userProgress.reduce((sum, p) => sum + p.wordsLearned, 0)}
            </Text>
            <Text style={styles.statLabel}>Words Learned</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{languages.length}</Text>
            <Text style={styles.statLabel}>Languages</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={[styles.content, isDarkMode && styles.darkContent]}>
        <Text style={[styles.sectionTitle, isDarkMode && styles.darkText]}>
          Choose a Language
        </Text>
        
        <FlatList
          data={languages}
          renderItem={renderLanguageCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.languagesList}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  darkContainer: {
    backgroundColor: '#121212',
  },
  header: {
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  darkModeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  darkContent: {
    backgroundColor: '#121212',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  darkText: {
    color: '#fff',
  },
  languagesList: {
    paddingBottom: 20,
  },
});