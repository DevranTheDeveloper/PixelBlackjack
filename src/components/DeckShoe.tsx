import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

export const DeckShoe: React.FC = () => {
    return (
        <View style={styles.container}>
            <View style={styles.shoeBody}>
                <View style={styles.cardBack} />
                <View style={[styles.cardBack, styles.cardStacked1]} />
                <View style={[styles.cardBack, styles.cardStacked2]} />
            </View>
            <Text style={styles.label}>DECK</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 60,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 20, // Spacing from dealer
    },
    shoeBody: {
        width: 50,
        height: 70,
        backgroundColor: '#3e2723', // Dark wood color
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#1a100e',
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardBack: {
        width: 40,
        height: 56,
        backgroundColor: '#639bff', // Blue card back
        borderWidth: 1,
        borderColor: '#fff',
        position: 'absolute',
        borderRadius: 2,
    },
    cardStacked1: {
        top: 4,
        left: 4,
    },
    cardStacked2: {
        top: 2,
        left: 2,
    },
    label: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10,
        fontFamily: 'Courier',
        marginTop: 4,
        fontWeight: 'bold',
    },
});
