import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card as CardType } from '../types';

interface CardProps {
    card: CardType;
}

export const Card: React.FC<CardProps> = ({ card }) => {
    if (card.isHidden) {
        return (
            <View style={[styles.card, styles.hiddenCard]}>
                <Text style={styles.hiddenText}>?</Text>
            </View>
        );
    }

    const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
    const suitSymbol = {
        hearts: '♥',
        diamonds: '♦',
        clubs: '♣',
        spades: '♠',
    }[card.suit];

    return (
        <View style={styles.card}>
            <View style={styles.topCorner}>
                <Text style={[styles.smallRank, isRed && styles.redText]}>{card.rank}</Text>
                <Text style={[styles.smallSuit, isRed && styles.redText]}>{suitSymbol}</Text>
            </View>
            <Text style={[styles.centerSuit, isRed && styles.redText]}>{suitSymbol}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        width: 60,
        height: 84,
        backgroundColor: '#fff',
        borderWidth: 3,
        borderColor: '#222',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        margin: 4,
        // Pixel art shadow
        shadowColor: '#000',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 0,
    },
    hiddenCard: {
        backgroundColor: '#639bff', // Pixel art back color
        borderColor: '#fff',
    },
    hiddenText: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    topCorner: {
        position: 'absolute',
        top: 2,
        left: 4,
        alignItems: 'center',
    },
    smallRank: {
        fontSize: 12,
        fontWeight: 'bold',
        fontFamily: 'Courier', // Monospace for pixel feel
    },
    smallSuit: {
        fontSize: 12,
    },
    centerSuit: {
        fontSize: 32,
    },
    redText: {
        color: '#d32f2f',
    },
});
