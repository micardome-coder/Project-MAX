import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { languages } from '../data/languages';
import { StorageService } from '../utils/storage';
import { Language, QuizQuestion, UserProgress } from '../types';

interface QuizzesScreenProps {
  navigation: any;
  route: any;
}

export const QuizzesScreen: React.FC<QuizzesScreenProps> = ({ navigation, route }) => {
  const { language } = route.params;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    loadUserData();
    generateQuizQuestions();
  }, []);

  const loadUserData = async () => {
    try {
      const settings = await StorageService.getAppSettings();
      setIsDarkMode(settings.isDarkMode);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const generateQuizQuestions = () => {
    const questions: QuizQuestion[] = [];
    const words = language.words;
    
    // Generate 5 random questions
    for (let i = 0; i < Math.min(5, words.length); i++) {
      const correctWord = words[i];
      const wrongOptions = words
        .filter(w => w.id !== correctWord.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(w => w.translation);
      
      const options = [correctWord.translation, ...wrongOptions]
        .sort(() => 0.5 - Math.random());
      
      questions.push({
        id: i.toString(),
        question: correctWord.english,
        correctAnswer: correctWord.translation,
        options,
        language: language.id
      });
    }
    
    setQuizQuestions(questions);
  };

  const currentQuestion = quizQuestions[currentQuestionIndex];

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) {
      Alert.alert('Please select an answer');
      return;
    }

    if (selectedAnswer === currentQuestion.correctAnswer) {
      setScore(score + 1);
    }

    setShowResult(true);
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      // Quiz completed
      const percentage = Math.round((score / quizQuestions.length) * 100);
      
      if (percentage >= 80) {
        // Mark some words as learned based on score
        await updateProgress();
      }

      Alert.alert(
        'Quiz Complete!',
        `You scored ${score}/${quizQuestions.length} (${percentage}%)`,
        [
          { text: 'Retake Quiz', onPress: restartQuiz },
          { text: 'Back to Home', onPress: () => navigation.navigate('Home') }
        ]
      );
    }
  };

  const updateProgress = async () => {
    try {
      const userProgress = await StorageService.getUserProgress();
      const progressIndex = userProgress.findIndex(p => p.languageId === language.id);
      
      if (progressIndex >= 0) {
        userProgress[progressIndex].wordsLearned = Math.min(
          userProgress[progressIndex].wordsLearned + Math.floor(score / 2),
          language.words.length
        );
      } else {
        userProgress.push({
          languageId: language.id,
          wordsLearned: Math.floor(score / 2),
          totalWords: language.words.length,
          streak: 1,
          lastPracticeDate: new Date().toISOString()
        });
      }

      await StorageService.saveUserProgress(userProgress);
      await StorageService.updateDailyStreak();
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResult(false);
    generateQuizQuestions();
  };

  const getAnswerButtonStyle = (option: string) => {
    if (!showResult) {
      return selectedAnswer === option ? styles.selectedAnswer : styles.answerButton;
    }

    if (option === currentQuestion.correctAnswer) {
      return styles.correctAnswer;
    } else if (option === selectedAnswer && option !== currentQuestion.correctAnswer) {
      return styles.wrongAnswer;
    }
    
    return styles.answerButton;
  };

  if (quizQuestions.length === 0) {
    return (
      <SafeAreaView style={[styles.container, isDarkMode && styles.darkContainer]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, isDarkMode && styles.darkText]}>
            Loading quiz...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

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
            <Text style={styles.languageName}>{language.name} Quiz</Text>
            <Text style={styles.progressText}>
              {currentQuestionIndex + 1} / {quizQuestions.length}
            </Text>
          </View>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <ScrollView style={[styles.content, isDarkMode && styles.darkContent]}>
        <View style={styles.questionContainer}>
          <Text style={[styles.questionText, isDarkMode && styles.darkText]}>
            What is the translation for:
          </Text>
          <Text style={[styles.questionWord, isDarkMode && styles.darkText]}>
            "{currentQuestion.question}"
          </Text>
        </View>

        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={getAnswerButtonStyle(option)}
              onPress={() => !showResult && handleAnswerSelect(option)}
              disabled={showResult}
            >
              <Text style={[
                styles.optionText,
                (showResult && option === currentQuestion.correctAnswer) && styles.correctText,
                (showResult && option === selectedAnswer && option !== currentQuestion.correctAnswer) && styles.wrongText
              ]}>
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {showResult && (
          <View style={styles.resultContainer}>
            <Text style={[
              styles.resultText,
              selectedAnswer === currentQuestion.correctAnswer ? styles.correctResult : styles.wrongResult
            ]}>
              {selectedAnswer === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect!'}
            </Text>
            {selectedAnswer !== currentQuestion.correctAnswer && (
              <Text style={[styles.correctAnswerText, isDarkMode && styles.darkText]}>
                Correct answer: {currentQuestion.correctAnswer}
              </Text>
            )}
          </View>
        )}

        <View style={styles.buttonContainer}>
          {!showResult ? (
            <TouchableOpacity
              style={[styles.submitButton, !selectedAnswer && styles.disabledButton]}
              onPress={handleSubmitAnswer}
              disabled={!selectedAnswer}
            >
              <Text style={styles.submitButtonText}>Submit Answer</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.nextButton} onPress={handleNextQuestion}>
              <Text style={styles.nextButtonText}>
                {currentQuestionIndex < quizQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </Text>
            </TouchableOpacity>
          )}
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
  },
  darkContent: {
    backgroundColor: '#121212',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#333',
  },
  darkText: {
    color: '#fff',
  },
  questionContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  questionText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  questionWord: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: 24,
  },
  answerButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  selectedAnswer: {
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  correctAnswer: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  wrongAnswer: {
    backgroundColor: '#F44336',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  correctText: {
    color: 'white',
    fontWeight: 'bold',
  },
  wrongText: {
    color: 'white',
    fontWeight: 'bold',
  },
  resultContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resultText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  correctResult: {
    color: '#4CAF50',
  },
  wrongResult: {
    color: '#F44336',
  },
  correctAnswerText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  buttonContainer: {
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nextButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});