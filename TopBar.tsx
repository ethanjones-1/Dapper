import React from 'react';
import { View, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface TopBarProps {
  onBack?: () => void;
  onFilter?: () => void;
}

export default function TopBar({ onBack, onFilter }: TopBarProps) {
  return (
    <View style={styles.topBar}>
      {/* Back/Undo Button */}
      <TouchableOpacity
        onPress={onBack || (() => Alert.alert('Back pressed!'))}
        style={styles.iconButton}
      >
        <MaterialCommunityIcons name="undo-variant" size={44} color="#FF0000" />
      </TouchableOpacity>

      {/* Center Logo */}
      <Text style={styles.logo}>Dapper</Text>

      {/* Filter/Options Button */}
      <TouchableOpacity
        onPress={onFilter || (() => Alert.alert('Filter pressed!'))}
        style={styles.iconButton}
      >
        <MaterialCommunityIcons name="tune-variant" size={44} color="#FF0000" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    height: 100,
    paddingTop: 40,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    zIndex: 10,
  },
  logo: {
    flex: 1,
    textAlign: 'center',
    fontSize: 38,
    fontWeight: 'bold',
    color: '#FF0000',
    letterSpacing: 2,
  },
  iconButton: {
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
}); 