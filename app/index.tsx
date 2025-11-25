import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../src/store/gameStore';

export default function HomeScreen() {
    const router = useRouter();
    const setupGame = useGameStore(state => state.setupGame);
    const [showBotSelector, setShowBotSelector] = useState(false);
    const [selectedBots, setSelectedBots] = useState(3);

    const handleStartGame = () => {
        setupGame(selectedBots);
        router.push('/game');
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>PIXEL BLACKJACK</Text>

            {!showBotSelector ? (
                <View style={styles.menu}>
                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => setShowBotSelector(true)}
                    >
                        <Text style={styles.buttonText}>VS BOTS</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.disabledButton]}
                        disabled={true}
                    >
                        <Text style={styles.buttonText}>ONLINE (SOON)</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.menu}>
                    <Text style={styles.subtitle}>SELECT BOTS</Text>

                    <View style={styles.botSelector}>
                        {[1, 2, 3].map(num => (
                            <TouchableOpacity
                                key={num}
                                style={[
                                    styles.botOption,
                                    selectedBots === num && styles.selectedBotOption
                                ]}
                                onPress={() => setSelectedBots(num)}
                            >
                                <Text style={styles.botOptionText}>{num}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TouchableOpacity
                        style={[styles.button, styles.startButton]}
                        onPress={handleStartGame}
                    >
                        <Text style={styles.buttonText}>START GAME</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => setShowBotSelector(false)}
                    >
                        <Text style={styles.backButtonText}>BACK</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#2C3E50',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#E74C3C',
        marginBottom: 50,
        fontFamily: 'Courier', // Pixel-like font
        textShadowColor: 'black',
        textShadowOffset: { width: 4, height: 4 },
        textShadowRadius: 0,
    },
    subtitle: {
        fontSize: 24,
        color: '#FFF',
        marginBottom: 20,
        fontFamily: 'Courier',
        textAlign: 'center',
    },
    menu: {
        width: '80%',
        alignItems: 'center',
    },
    button: {
        backgroundColor: '#3498DB',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 0, // Pixel art style
        borderWidth: 4,
        borderColor: '#2980B9',
        marginBottom: 20,
        width: '100%',
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: '#95A5A6',
        borderColor: '#7F8C8D',
        opacity: 0.7,
    },
    startButton: {
        backgroundColor: '#2ECC71',
        borderColor: '#27AE60',
        marginTop: 20,
    },
    buttonText: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Courier',
    },
    botSelector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 10,
    },
    botOption: {
        backgroundColor: '#34495E',
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#2C3E50',
    },
    selectedBotOption: {
        backgroundColor: '#F1C40F',
        borderColor: '#F39C12',
    },
    botOptionText: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Courier',
    },
    backButton: {
        marginTop: 10,
    },
    backButtonText: {
        color: '#BDC3C7',
        fontSize: 16,
        fontFamily: 'Courier',
        textDecorationLine: 'underline',
    },
});
