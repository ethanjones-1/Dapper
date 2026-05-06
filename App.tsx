import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import SavedScreen from './src/screens/SavedScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { theme } from './src/lib/theme';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <PaperProvider theme={theme as any}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarShowLabel: false,
            tabBarStyle: {
              backgroundColor: theme.colors.background,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              position: 'absolute',
              height: 80,
              shadowColor: '#000',
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 8,
            },
            tabBarIcon: ({ color, size, focused }) => {
              let iconName: React.ComponentProps<typeof Icon>['name'] = 'home-outline';
              if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
              if (route.name === 'Saved') iconName = focused ? 'heart' : 'heart-outline';
              if (route.name === 'Profile') iconName = focused ? 'account' : 'account-outline';
              return <Icon name={iconName} color={color} size={32} style={{ alignSelf: 'center' }} />;
            },
            tabBarActiveTintColor: '#FF0000',
            tabBarInactiveTintColor: '#BDBDBD',
          })}
        >
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Saved" component={SavedScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
} 