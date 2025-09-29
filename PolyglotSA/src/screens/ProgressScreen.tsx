import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { languages } from '../data/languages';
import { StorageService } from '../utils/storage';
import { UserProgress, Language } from '../types';

interface ProgressScreenProps {
  navigation: any;
}

export const ProgressScreen: React.FC<ProgressScreenProps> = ({ navigation }) => {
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
    return userProgress.find(p => p.languageId === languageId);
  };

  const getTotalWordsLearned = () => {
    return userProgress.reduce((sum, p) => sum + p.wordsLearned, 0);
  };

  const getTotalWords = () => {
    return languages.reduce((sum, l) => sum + l.words.length, 0);
  };

  const getLanguagesWithProgress = () => {
    return languages.map(language => {
      const progress = getProgressForLanguage(language.id);
      return {
        language,
        progress: progress || {
          languageId: language.id,
          wordsLearned: 0,
          totalWords: language.words.length,
          streak: 0,
          lastPracticeDate: ''
        }
      };
    });
  };

  const renderLanguageProgress = ({ language, progress }: { language: Language, progress: UserProgress }) => {
    const percentage = (progress.wordsLearned / progress.totalWords) * 100;
    
    return (
      <View key={language.id} style={[styles.languageCard, isDarkMode && styles.darkLanguageCard]}>
        <View style={styles.languageHeader}>
          <Text style={styles.flag}>{language.flag}</Text>
          <View style={styles.languageInfo}>
            <Text style={[styles.languageName, isDarkMode && styles.darkText]}>
              {language.name}
            </Text>
            <Text style={[styles.nativeName, isDarkMode && styles.darkSubtext]}>
              {language.nativeName}
            </Text>
          </View>
          <View style={styles.progressStats}>
            <Text style={[styles.wordsLearned, isDarkMode && styles.darkText]}>
              {progress.wordsLearned}/{progress.totalWords}
            </Text>
            <Text style={[styles.percentage, isDarkMode && styles.darkSubtext]}>
              {Math.round(percentage)}%
            </Text>
          </View>
        </View>
        
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, isDarkMode && styles.darkProgressBar]}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${percentage}%`, backgroundColor: language.color }
              ]} 
            />
          </View>
        </View>
        
        <View style={styles.languageActions}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: language.color }]}
            onPress={() => navigation.navigate('Flashcards', { language })}
          >
            <Ionicons name="layers" size={16} color="white" />
            <Text style={styles.actionButtonText}>Flashcards</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: language.color }]}
            onPress={() => navigation.navigate('Quizzes', { language })}
          >
            <Ionicons name="help-circle" size={16} color="white" />
            <Text style={styles.actionButtonText}>Quiz</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.darkContainer]}>
      <LinearGradient
        colors={isDarkMode ? ['#1a1a1a', '#2d2d2d'] : ['#667eea', '#764ba2']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.title}>Your Progress</Text>
          <Text style={styles.subtitle}>Track your learning journey</Text>
        </View>
        
        <View style={styles.overallStats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{dailyStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{getTotalWordsLearned()}</Text>
            <Text style={styles.statLabel}>Words Learned</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {Math.round((getTotalWordsLearned() / getTotalWords()) * 100)}%
            </Text>
            <Text style={styles.statLabel}>Overall Progress</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={[styles.content, isDarkMode && styles.darkContent]}>
        <Text style={[styles.sectionTitle, isDarkMode && styles.darkText]}>
          Language Progress
        </Text>
        
        {getLanguagesWithProgress().map(({ language, progress }) => 
          renderLanguageProgress({ language, progress })
        )}
        
        <View style={styles.achievementsContainer}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.darkText]}>
            Achievements
          </Text>
          
          <View style={[styles.achievementCard, isDarkMode && styles.darkAchievementCard]}>
            <Ionicons 
              name={dailyStreak >= 7 ? "trophy" : "trophy-outline"} 
              size={32} 
              color={dailyStreak >= 7 ? "#FFD700" : "#ccc"} 
            />
            <View style={styles.achievementInfo}>
              <Text style={[styles.achievementTitle, isDarkMode && styles.darkText]}>
                7-Day Streak
              </Text>
              <Text style={[styles.achievementDescription, isDarkMode && styles.darkSubtext]}>
                Practice for 7 consecutive days
              </Text>
            </View>
            <Text style={[styles.achievementStatus, isDarkMode && styles.darkSubtext]}>
              {dailyStreak >= 7 ? "Unlocked!" : `${7 - dailyStreak} days to go`}
            </Text>
          </View>
          
          <View style={[styles.achievementCard, isDarkMode && styles.darkAchievementCard]}>
            <Ionicons 
              name={getTotalWordsLearned() >= 50 ? "star" : "star-outline"} 
              size={32} 
              color={getTotalWordsLearned() >= 50 ? "#FFD700" : "#ccc"} 
            />
            <View style={styles.achievementInfo}>
              <Text style={[styles.achievementTitle, isDarkMode && styles.darkText]}>
                50 Words Master
              </Text>
              <Text style={[styles.achievementDescription, isDarkMode && styles.darkSubtext]}>
                Learn 50 words across all languages
              </Text>
            </View>
            <Text style={[styles.achievementStatus, isDarkMode && styles.darkSubtext]}>
              {getTotalWordsLearned() >= 50 ? "Unlocked!" : `${50 - getTotalWordsLearned()} words to go`}
            </Text>
          </View>
        </View>
      </ScrollView>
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
  overallStats: {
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
  darkSubtext: {
    color: '#ccc',
  },
  languageCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  darkLanguageCard: {
    backgroundColor: '#2d2d2d',
  },
  languageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  flag: {
    fontSize: 24,
    marginRight: 12,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  nativeName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  progressStats: {
    alignItems: 'flex-end',
  },
  wordsLearned: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  percentage: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  progressBarContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
  },
  darkProgressBar: {
    backgroundColor: '#404040',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  languageActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flex: 1,
    marginHorizontal: 4,
    justifyContent: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  achievementsContainer: {
    marginTop: 20,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  darkAchievementCard: {
    backgroundColor: '#2d2d2d',
  },
  achievementInfo: {
    flex: 1,
    marginLeft: 12,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  achievementDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  achievementStatus: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
});