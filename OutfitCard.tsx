import React from 'react';
import { View, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
export const CARD_WIDTH = SCREEN_WIDTH * 0.9;
export const CARD_HEIGHT = SCREEN_HEIGHT * 0.39;

type OutfitCardProps = {
  outfit: any;
  cardHeight?: number;
  onPress?: () => void;
};

export const OutfitCard = ({ outfit, cardHeight, onPress }: OutfitCardProps) => {
  const height = cardHeight || CARD_HEIGHT;
  const CardContainer = onPress ? TouchableOpacity : View;
  return (
    <CardContainer style={[styles.card, { height }]} onPress={onPress} activeOpacity={0.85}>
      <Image
        source={{ uri: outfit.imageUrl }}
        style={[styles.image, { height: height * 0.6 }]}
      />
      <Text style={styles.brand}>{outfit.brand}</Text>
      <Text style={styles.name}>{outfit.name}</Text>
      <Text style={styles.items}>{outfit.items.join(', ')}</Text>
      <Text style={styles.price}>£{outfit.price}</Text>
    </CardContainer>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    width: CARD_WIDTH,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  image: {
    width: CARD_WIDTH * 0.95,
    borderRadius: 16,
    marginBottom: 18,
    resizeMode: 'cover',
    alignSelf: 'center',
  },
  brand: {
    fontWeight: 'bold',
    fontSize: 20,
    color: '#FF0000',
    textAlign: 'center',
    marginBottom: 2,
  },
  name: {
    fontSize: 16,
    marginVertical: 2,
    textAlign: 'center',
  },
  items: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
    textAlign: 'center',
  },
  price: {
    fontWeight: 'bold',
    fontSize: 18,
    color: '#222',
    marginTop: 4,
    textAlign: 'center',
  },
}); 