import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgress, AppSettings } from '../types';

const STORAGE_KEYS = {
  USER_PROGRESS: 'user_progress',
  APP_SETTINGS: 'app_settings',
  DAILY_STREAK: 'daily_streak',
  LAST_PRACTICE_DATE: 'last_practice_date'
};

export const StorageService = {
  // User Progress
  async getUserProgress(): Promise<UserProgress[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROGRESS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting user progress:', error);
      return [];
    }
  },

  async saveUserProgress(progress: UserProgress[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PROGRESS, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving user progress:', error);
    }
  },

  // App Settings
  async getAppSettings(): Promise<AppSettings> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
      return data ? JSON.parse(data) : {
        isDarkMode: false,
        selectedLanguage: 'zulu',
        dailyGoal: 10
      };
    } catch (error) {
      console.error('Error getting app settings:', error);
      return {
        isDarkMode: false,
        selectedLanguage: 'zulu',
        dailyGoal: 10
      };
    }
  },

  async saveAppSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving app settings:', error);
    }
  },

  // Daily Streak
  async getDailyStreak(): Promise<number> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_STREAK);
      return data ? parseInt(data) : 0;
    } catch (error) {
      console.error('Error getting daily streak:', error);
      return 0;
    }
  },

  async updateDailyStreak(): Promise<number> {
    try {
      const lastPracticeDate = await AsyncStorage.getItem(STORAGE_KEYS.LAST_PRACTICE_DATE);
      const today = new Date().toDateString();
      
      if (lastPracticeDate !== today) {
        const currentStreak = await this.getDailyStreak();
        const newStreak = lastPracticeDate ? currentStreak + 1 : 1;
        
        await AsyncStorage.setItem(STORAGE_KEYS.DAILY_STREAK, newStreak.toString());
        await AsyncStorage.setItem(STORAGE_KEYS.LAST_PRACTICE_DATE, today);
        
        return newStreak;
      }
      
      return await this.getDailyStreak();
    } catch (error) {
      console.error('Error updating daily streak:', error);
      return 0;
    }
  }
};