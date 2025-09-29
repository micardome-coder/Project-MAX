import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { FlashcardsScreen } from '../screens/FlashcardsScreen';
import { QuizzesScreen } from '../screens/QuizzesScreen';
import { ProgressScreen } from '../screens/ProgressScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="Flashcards" component={FlashcardsScreen} />
    <Stack.Screen name="Quizzes" component={QuizzesScreen} />
  </Stack.Navigator>
);

const ProgressStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProgressMain" component={ProgressScreen} />
    <Stack.Screen name="Flashcards" component={FlashcardsScreen} />
    <Stack.Screen name="Quizzes" component={QuizzesScreen} />
  </Stack.Navigator>
);

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Flashcards') {
              iconName = focused ? 'layers' : 'layers-outline';
            } else if (route.name === 'Quizzes') {
              iconName = focused ? 'help-circle' : 'help-circle-outline';
            } else if (route.name === 'Progress') {
              iconName = focused ? 'stats-chart' : 'stats-chart-outline';
            } else {
              iconName = 'circle';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#667eea',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            backgroundColor: 'white',
            borderTopWidth: 1,
            borderTopColor: '#e0e0e0',
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          headerShown: false,
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeStack}
          options={{ tabBarLabel: 'Home' }}
        />
        <Tab.Screen 
          name="Flashcards" 
          component={FlashcardsScreen}
          options={{ tabBarLabel: 'Flashcards' }}
        />
        <Tab.Screen 
          name="Quizzes" 
          component={QuizzesScreen}
          options={{ tabBarLabel: 'Quizzes' }}
        />
        <Tab.Screen 
          name="Progress" 
          component={ProgressStack}
          options={{ tabBarLabel: 'Progress' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};