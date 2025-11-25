import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ImageBackground, TouchableOpacity } from 'react-native';
import { useGameStore } from '../src/store/gameStore';
import { PlayerSpot } from '../src/components/PlayerSpot';
import { Controls } from '../src/components/Controls';

import { DeckShoe } from '../src/components/DeckShoe';

export default function GameScreen() {
  const {
    players,
    dealer,
    gameStatus,
    currentTurnIndex,
    winnerIds,
    placeBet,
    hit,
    stand,
    resetGame
  } = useGameStore();

  useEffect(() => {
    // Auto start for now to test
    if (gameStatus === 'betting') {
      placeBet(100);
    }
  }, [gameStatus]);

  const mainPlayer = players[0];
  const bots = players.slice(1);

  return (
    <View style={styles.background}>
      <SafeAreaView style={styles.container}>
        <View style={styles.dealerArea}>
          <View style={styles.dealerRow}>
            <PlayerSpot player={dealer} isActive={gameStatus === 'dealerTurn'} />
            <DeckShoe />
          </View>
        </View>

        <View style={styles.tableCenter}>
          {gameStatus === 'finished' && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultText}>
                {winnerIds.includes(mainPlayer.id) ? 'YOU WIN!' : 'GAME OVER'}
              </Text>
              <TouchableOpacity onPress={resetGame}>
                <Text style={styles.subResultText}>
                  TAP TO PLAY AGAIN
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.botsArea}>
          {bots.map((bot, index) => (
            <View key={bot.id} style={styles.botWrapper}>
              <PlayerSpot
                player={bot}
                isActive={currentTurnIndex === index + 1}
              />
            </View>
          ))}
        </View>

        <View style={styles.playerArea}>
          <PlayerSpot
            player={mainPlayer}
            isActive={currentTurnIndex === 0 && gameStatus === 'playing'}
          />
          <Controls
            onHit={hit}
            onStand={stand}
            canAct={currentTurnIndex === 0 && gameStatus === 'playing'}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#35654d', // Green felt color
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 10,
  },
  dealerArea: {
    alignItems: 'center',
    marginTop: 40,
  },
  dealerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tableCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botsArea: {
    flexDirection: 'row',
    justifyContent: 'space-around', // Better spacing
    paddingHorizontal: 10,
    marginBottom: 10,
    width: '100%', // Ensure full width
  },
  botWrapper: {
    transform: [{ scale: 0.8 }],
    minWidth: 80, // Ensure minimum width
  },
  playerArea: {
    alignItems: 'center',
    marginBottom: 40, // More space at bottom
    justifyContent: 'flex-end',
  },
  resultContainer: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#ffd700',
    zIndex: 100,
  },
  resultText: {
    color: '#ffd700',
    fontSize: 32,
    fontWeight: 'bold',
    fontFamily: 'Courier',
    marginBottom: 10,
  },
  subResultText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Courier',
    textDecorationLine: 'underline',
  },
});
