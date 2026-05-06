import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, PanResponder, Modal, Pressable, Linking, Image, ScrollView } from 'react-native';
import { OutfitCard, CARD_WIDTH, CARD_HEIGHT } from '../components/OutfitCard';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Text } from 'react-native-paper';
import TopBar from '../components/TopBar';
import Slider from '@react-native-community/slider';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = 0.25 * SCREEN_WIDTH;
const SWIPE_UP_THRESHOLD = -150;


export default function HomeScreen() {
  const [outfits, setOutfits] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeMsg, setSwipeMsg] = useState('');
  const [cardAreaHeight, setCardAreaHeight] = useState<number | null>(null);
  const [inspectOutfit, setInspectOutfit] = useState<any | null>(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(500); // default max
  const [priceFilter, setPriceFilter] = useState<number | null>(null);
  const position = useRef(new Animated.ValueXY()).current;

  useEffect(() => {
    const fetchOutfits = async () => {
      const snapshot = await getDocs(collection(db, 'outfits'));
      setOutfits(snapshot.docs.map(doc => doc.data()));
    };
    fetchOutfits();
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 10 || Math.abs(gesture.dy) > 10,
      onPanResponderMove: Animated.event([
        null,
        { dx: position.x, dy: position.y },
      ], { useNativeDriver: false }),
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          forceSwipe('right');
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          forceSwipe('left');
        } else if (gesture.dy < SWIPE_UP_THRESHOLD) {
          forceSwipe('up');
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const forceSwipe = (direction: 'left' | 'right' | 'up') => {
    let x = 0, y = 0;
    if (direction === 'right') x = SCREEN_WIDTH;
    if (direction === 'left') x = -SCREEN_WIDTH;
    if (direction === 'up') y = -SCREEN_WIDTH;
    Animated.timing(position, {
      toValue: { x, y },
      duration: 250,
      useNativeDriver: false,
    }).start(() => onSwipeComplete(direction));
  };

  const onSwipeComplete = (direction: 'left' | 'right' | 'up') => {
    let msg = '';
    if (direction === 'right') msg = 'Yes! 👉';
    if (direction === 'left') msg = 'Nope 👈';
    if (direction === 'up') msg = 'Pinned 📌';
    setSwipeMsg(msg);
    position.setValue({ x: 0, y: 0 });
    setCurrentIndex(idx => idx + 1);
    setTimeout(() => setSwipeMsg(''), 1000);
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: false,
    }).start();
  };

  // Filter outfits by price if filter is set
  const filteredOutfits = priceFilter
    ? outfits.filter(o => Number(o.price) <= priceFilter)
    : outfits;

  const renderCards = () => {
    if (currentIndex >= filteredOutfits.length) {
      return <Text>No more outfits!</Text>;
    }
    return filteredOutfits.slice(currentIndex, currentIndex + 2).map((outfit, i) => {
      if (i === 0) {
        return (
          <Animated.View
            key={currentIndex}
            style={[styles.card, position.getLayout()]}
            {...panResponder.panHandlers}
          >
            <OutfitCard
              outfit={outfit}
              cardHeight={cardAreaHeight ? cardAreaHeight * 0.75 : undefined}
              onPress={() => setInspectOutfit(outfit)}
            />
          </Animated.View>
        );
      } else {
        return (
          <View key={currentIndex + 1} style={[styles.card, { zIndex: -1 }]}>
            <OutfitCard
              outfit={outfit}
              cardHeight={cardAreaHeight ? cardAreaHeight * 0.75 : undefined}
              onPress={() => setInspectOutfit(outfit)}
            />
          </View>
        );
      }
    });
  };

  return (
    <View style={styles.container}>
      <TopBar
        onBack={() => {
          setCurrentIndex(idx => (idx > 0 ? idx - 1 : 0));
          position.setValue({ x: 0, y: 0 }); // reset card position
        }}
        onFilter={() => setFilterModalVisible(true)}
      />
      {/* Card area fills the whole screen */}
      <View
        style={styles.cardArea}
        onLayout={e => setCardAreaHeight(e.nativeEvent.layout.height)}
      >
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' }}>
          {outfits.length > 0 && cardAreaHeight
            ? renderCards()
            : <Text>Loading outfits...</Text>}
        </View>
        {swipeMsg ? <Text style={styles.swipeMsg}>{swipeMsg}</Text> : null}
      </View>
      {/* Inspect Modal */}
      <Modal
        visible={!!inspectOutfit}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setInspectOutfit(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 20 }}>
              {inspectOutfit && (
                <>
                  <Image
                    source={{ uri: inspectOutfit.imageUrl }}
                    style={{ width: 320, height: 320, borderRadius: 20, marginBottom: 16 }}
                  />
                  <Text style={styles.modalBrand}>{inspectOutfit.brand}</Text>
                  <Text style={styles.modalName}>{inspectOutfit.name}</Text>
                  <Text style={styles.modalItems}>{inspectOutfit.items?.join(', ')}</Text>
                  <Text style={styles.modalPrice}>£{inspectOutfit.price}</Text>
                  <Pressable
                    style={styles.buyButton}
                    onPress={() => Linking.openURL(inspectOutfit.affiliateUrl || inspectOutfit.link || inspectOutfit.url || '#')}
                  >
                    <Text style={styles.buyButtonText}>Buy Now</Text>
                  </Pressable>
                  <Pressable style={styles.closeButton} onPress={() => setInspectOutfit(null)}>
                    <Text style={styles.closeButtonText}>Close</Text>
                  </Pressable>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: 340, alignItems: 'stretch', padding: 24 }]}> 
            <Text style={{ fontWeight: 'bold', fontSize: 22, color: '#FF0000', textAlign: 'center', marginBottom: 16 }}>Filter by Price</Text>
            <Text style={{ fontSize: 18, textAlign: 'center', marginBottom: 8 }}>Max Price: £{maxPrice}</Text>
            <Slider
              minimumValue={10}
              maximumValue={1000}
              step={5}
              value={maxPrice}
              onValueChange={setMaxPrice}
              minimumTrackTintColor="#FF0000"
              maximumTrackTintColor="#ddd"
              thumbTintColor="#FF0000"
              style={{ width: '100%', height: 40 }}
            />
            <Pressable
              style={styles.buyButton}
              onPress={() => {
                setPriceFilter(maxPrice);
                setCurrentIndex(0);
                setFilterModalVisible(false);
              }}
            >
              <Text style={styles.buyButtonText}>Apply</Text>
            </Pressable>
            <Pressable style={styles.closeButton} onPress={() => setFilterModalVisible(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topBar: {
    height: 80,
    paddingTop: 32,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    zIndex: 10,
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF0000',
    letterSpacing: 2,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)', //offwhite 
    //  // light green for debug
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  swipeMsg: {
    position: 'absolute',
    bottom: 80,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF0000',
    alignSelf: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 0,
    width: 350,
    maxHeight: '80%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  modalBrand: {
    fontWeight: 'bold',
    fontSize: 24,
    color: '#FF0000',
    textAlign: 'center',
    marginBottom: 4,
  },
  modalName: {
    fontSize: 18,
    marginVertical: 2,
    textAlign: 'center',
  },
  modalItems: {
    fontSize: 16,
    color: '#888',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalPrice: {
    fontWeight: 'bold',
    fontSize: 22,
    color: '#222',
    marginTop: 4,
    marginBottom: 16,
    textAlign: 'center',
  },
  buyButton: {
    backgroundColor: '#FF0000',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginBottom: 12,
  },
  buyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: '#eee',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  closeButtonText: {
    color: '#FF0000',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
});
