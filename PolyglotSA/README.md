# Polyglot SA - South African Language Learning App

A comprehensive React Native Expo mobile application for learning South African languages. This app helps users learn 11 official South African languages through interactive flashcards, quizzes, and progress tracking.

## 🌍 Languages Included

- **isiZulu** - isiZulu
- **isiXhosa** - isiXhosa  
- **Afrikaans** - Afrikaans
- **Sepedi** - Sepedi
- **Setswana** - Setswana
- **Sesotho** - Sesotho
- **Xitsonga** - Xitsonga
- **siSwati** - siSwati
- **Tshivenda** - Tshivenda
- **isiNdebele** - isiNdebele
- **English** - English

## ✨ Features

### Core Features
- **Interactive Flashcards**: Learn words with flip animations
- **Multiple Choice Quizzes**: Test your knowledge with randomized questions
- **Progress Tracking**: Monitor your learning progress per language
- **Daily Streak Counter**: Track consecutive days of practice
- **Achievement System**: Unlock achievements for milestones

### UI/UX Features
- **Modern Design**: Clean, colorful interface with gradient backgrounds
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Layout**: Optimized for mobile devices
- **Language Cards**: Beautiful cards with flags and progress indicators
- **Smooth Animations**: Engaging flip animations and transitions

### Technical Features
- **Local Storage**: Persistent data storage using AsyncStorage
- **TypeScript**: Full type safety throughout the application
- **Modular Architecture**: Well-organized code structure
- **Expandable Data**: Easy to add more words and languages

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator (or physical device with Expo Go app)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PolyglotSA
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - For iOS: `npm run ios`
   - For Android: `npm run android`
   - For web: `npm run web`

## 📱 App Structure

```
src/
├── components/          # Reusable UI components
│   └── LanguageCard.tsx
├── data/               # Language data and words
│   └── languages.ts
├── navigation/         # Navigation configuration
│   └── AppNavigator.tsx
├── screens/           # Main app screens
│   ├── HomeScreen.tsx
│   ├── FlashcardsScreen.tsx
│   ├── QuizzesScreen.tsx
│   └── ProgressScreen.tsx
├── types/             # TypeScript type definitions
│   └── index.ts
└── utils/             # Utility functions
    └── storage.ts
```

## 🎯 How to Use

### Home Screen
- View all available South African languages
- See your progress for each language
- Check your daily streak and total words learned
- Toggle dark mode on/off

### Flashcards
- Select a language to start learning
- Tap cards to flip between English and translation
- Mark words as "Learned" to track progress
- Navigate through all words in the language

### Quizzes
- Take multiple choice quizzes for any language
- Answer questions about word translations
- Get immediate feedback on correct/incorrect answers
- Earn progress points based on quiz performance

### Progress
- View detailed progress for each language
- See overall learning statistics
- Track achievements and milestones
- Access flashcards and quizzes directly from progress cards

## 🔧 Customization

### Adding New Words
Edit `src/data/languages.ts` to add more words to any language:

```typescript
{
  id: 'unique-id',
  english: 'English word',
  translation: 'Translation in target language',
  category: 'Category name',
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}
```

### Adding New Languages
Add new language objects to the `languages` array in `src/data/languages.ts`:

```typescript
{
  id: 'language-id',
  name: 'Language Name',
  nativeName: 'Native Language Name',
  flag: '🏳️',
  color: '#HEXCOLOR',
  words: [/* array of words */]
}
```

### Styling
- Modify colors in `src/data/languages.ts` for language-specific themes
- Update global styles in individual screen files
- Customize the dark mode colors throughout the app

## 🚀 Future Enhancements

### Planned Features
- **Backend Integration**: Connect to Node.js + MongoDB backend
- **Audio Pronunciation**: Add audio files for correct pronunciation
- **Advanced Quizzes**: Sentence completion, listening exercises
- **Social Features**: Share progress, compete with friends
- **Offline Mode**: Download content for offline learning
- **Spaced Repetition**: Smart algorithm for optimal learning intervals

### Backend Integration
The app is structured to easily integrate with a backend:
- User progress can be synced to a database
- Additional words/phrases can be fetched from an API
- User accounts and cloud sync can be implemented
- Analytics and learning insights can be added

## 🛠️ Technical Details

### Dependencies
- **React Navigation**: Tab and stack navigation
- **Expo Linear Gradient**: Beautiful gradient backgrounds
- **React Native Reanimated**: Smooth animations
- **AsyncStorage**: Local data persistence
- **Expo Vector Icons**: Icon library

### Performance
- Optimized FlatList rendering for large language lists
- Efficient state management with React hooks
- Minimal re-renders with proper component structure
- Smooth animations with native driver

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## 📞 Support

If you encounter any issues or have questions, please open an issue on the GitHub repository.

---

**Happy Learning! 🎓**

Start your journey to learn South African languages with Polyglot SA!