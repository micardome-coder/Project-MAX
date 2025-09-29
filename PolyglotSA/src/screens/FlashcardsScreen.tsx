import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { languages } from '../data/languages';
import { StorageService } from '../utils/storage';
import { Language, Word, UserProgress } from '../types';

interface FlashcardsScreenProps {
  navigation: any;
  route: any;
}

const { width } = Dimensions.get('window');

export const FlashcardsScreen: React.FC<FlashcardsScreenProps> = ({ navigation, route }) => {
  const { language } = route.params;
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const flipAnimation = useSharedValue(0);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const [progress, settings] = await Promise.all([
        StorageService.getUserProgress(),
        StorageService.getAppSettings()
      ]);
      
      setUserProgress(progress);
      setIsDarkMode(settings.isDarkMode);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const currentWord = language.words[currentWordIndex];

  const flipCard = () => {
    if (isFlipped) {
      flipAnimation.value = withTiming(0, { duration: 600 });
    } else {
      flipAnimation.value = withTiming(1, { duration: 600 });
    }
    setIsFlipped(!isFlipped);
  };

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = flipAnimation.value * 180;
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = 180 + flipAnimation.value * 180;
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
    };
  });

  const markAsLearned = async () => {
    try {
      const progressIndex = userProgress.findIndex(p => p.languageId === language.id);
      let updatedProgress = [...userProgress];

      if (progressIndex >= 0) {
        updatedProgress[progressIndex].wordsLearned += 1;
      } else {
        updatedProgress.push({
          languageId: language.id,
          wordsLearned: 1,
          totalWords: language.words.length,
          streak: 1,
          lastPracticeDate: new Date().toISOString()
        });
      }

      await StorageService.saveUserProgress(updatedProgress);
      await StorageService.updateDailyStreak();
      setUserProgress(updatedProgress);

      Alert.alert('Great!', 'Word marked as learned!', [
        { text: 'OK', onPress: nextCard }
      ]);
    } catch (error) {
      console.error('Error marking word as learned:', error);
    }
  };

  const nextCard = () => {
    if (currentWordIndex < language.words.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
      setIsFlipped(false);
      flipAnimation.value = 0;
    } else {
      Alert.alert(
        'Congratulations!',
        'You\'ve completed all flashcards for this language!',
        [
          { text: 'Restart', onPress: () => {
            setCurrentWordIndex(0);
            setIsFlipped(false);
            flipAnimation.value = 0;
          }},
          { text: 'Back to Home', onPress: () => navigation.navigate('Home') }
        ]
      );
    }
  };

  const previousCard = () => {
    if (currentWordIndex > 0) {
      setCurrentWordIndex(currentWordIndex - 1);
      setIsFlipped(false);
      flipAnimation.value = 0;
    }
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.darkContainer]}>
      <LinearGradient
        colors={isDarkMode ? ['#1a1a1a', '#2d2d2d'] : ['#667eea', '#764ba2']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.languageName}>{language.name}</Text>
            <Text style={styles.progressText}>
              {currentWordIndex + 1} / {language.words.length}
            </Text>
          </View>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <View style={[styles.content, isDarkMode && styles.darkContent]}>
        <View style={styles.cardContainer}>
          <View style={styles.card}>
            <Animated.View style={[styles.cardFace, frontAnimatedStyle]}>
              <LinearGradient
                colors={[language.color, `${language.color}CC`]}
                style={styles.cardGradient}
              >
                <Text style={styles.cardText}>{currentWord.english}</Text>
                <Text style={styles.cardCategory}>{currentWord.category}</Text>
              </LinearGradient>
            </Animated.View>

            <Animated.View style={[styles.cardFace, styles.cardBack, backAnimatedStyle]}>
              <LinearGradient
                colors={[language.color, `${language.color}CC`]}
                style={styles.cardGradient}
              >
                <Text style={styles.cardText}>{currentWord.translation}</Text>
                <Text style={styles.cardCategory}>{currentWord.category}</Text>
              </LinearGradient>
            </Animated.View>
          </View>
        </View>

        <TouchableOpacity style={styles.flipButton} onPress={flipCard}>
          <Ionicons name="refresh" size={24} color="white" />
          <Text style={styles.flipButtonText}>
            {isFlipped ? 'Show English' : 'Show Translation'}
          </Text>
        </TouchableOpacity>

        <View style={styles.controls}>
          <TouchableOpacity 
            style={[styles.controlButton, currentWordIndex === 0 && styles.disabledButton]} 
            onPress={previousCard}
            disabled={currentWordIndex === 0}
          >
            <Ionicons name="chevron-back" size={24} color="white" />
            <Text style={styles.controlButtonText}>Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.learnedButton} onPress={markAsLearned}>
            <Ionicons name="checkmark-circle" size={24} color="white" />
            <Text style={styles.controlButtonText}>Learned</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.controlButton} onPress={nextCard}>
            <Text style={styles.controlButtonText}>Next</Text>
            <Ionicons name="chevron-forward" size={24} color="white" />
          </TouchableOpacity>
        </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerInfo: {
    alignItems: 'center',
  },
  languageName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  progressText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  darkContent: {
    backgroundColor: '#121212',
  },
  cardContainer: {
    width: width - 40,
    height: 300,
    marginBottom: 30,
  },
  card: {
    flex: 1,
    position: 'relative',
  },
  cardFace: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
    borderRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  cardBack: {
    transform: [{ rotateY: '180deg' }],
  },
  cardGradient: {
    flex: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cardText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
  },
  cardCategory: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  flipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    marginBottom: 30,
  },
  flipButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
    marginHorizontal: 5,
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  learnedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
    marginHorizontal: 5,
    justifyContent: 'center',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 4,
  },
});