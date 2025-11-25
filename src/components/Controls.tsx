import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface ControlsProps {
    onHit: () => void;
    onStand: () => void;
    canAct: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ onHit, onStand, canAct }) => {
    if (!canAct) return <View style={styles.placeholder} />;

    return (
        <View style={styles.container}>
            <TouchableOpacity style={[styles.button, styles.hitButton]} onPress={onHit}>
                <Text style={styles.buttonText}>HIT</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.standButton]} onPress={onStand}>
                <Text style={styles.buttonText}>STAND</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
        marginTop: 20,
    },
    placeholder: {
        height: 60,
        marginTop: 20,
    },
    button: {
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 4,
        borderWidth: 3,
        // Pixel art button style
        shadowColor: '#000',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 0,
    },
    hitButton: {
        backgroundColor: '#4caf50',
        borderColor: '#1b5e20',
    },
    standButton: {
        backgroundColor: '#f44336',
        borderColor: '#b71c1c',
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
        fontFamily: 'Courier',
    },
});
