import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '../types';
import { Hand } from './Hand';

interface PlayerSpotProps {
    player: Player;
    isActive: boolean;
}

export const PlayerSpot: React.FC<PlayerSpotProps> = ({ player, isActive }) => {
    // Hide bot cards unless game is finished
    const showCards = !player.isBot || player.status === 'playing' ? player.hand : player.hand.map(c => ({ ...c, isHidden: true }));
    // Actually, user requested to NOT see bot cards. Usually in blackjack you see one dealer card and all player cards.
    // But user said "bot oyuncunun kartlarını görmeyelim".
    // Let's interpret this as: keep them hidden (face down) until the end.
    // EXCEPT for the dealer who follows standard rules (handled in store).

    // Logic:
    // If it's the main player -> Show cards
    // If it's the dealer -> Show cards (store handles hidden card)
    // If it's a bot -> Hide ALL cards until game is finished? Or maybe just keep them hidden always?
    // Let's assume hide until game over.

    const displayHand = player.isBot && !player.isDealer
        ? player.hand.map(c => ({ ...c, isHidden: true }))
        : player.hand;

    // If game is finished, reveal bot cards? User didn't specify, but usually you want to see why you lost/won.
    // Let's reveal at the end.
    const finalHand = (player.isBot && !player.isDealer && player.status !== 'playing' && player.status !== 'waiting' && player.status !== 'stand') // Reveal if bust/blackjack/etc? Or just at game over state?
    // Better check: if game is finished, show all.
    // We don't have gameStatus here directly. Let's assume if status is NOT playing/waiting/stand, we might show?
    // Actually, let's just use the 'isHidden' property from the card itself for Dealer, 
    // and FORCE hide for bots if not finished.
    // But we don't have "gameFinished" prop here.
    // Let's just hide them for now as requested.

    return (
        <View style={[styles.container, isActive && styles.activeContainer]}>
            <View style={styles.infoRow}>
                <Text style={styles.name}>{player.name}</Text>
                {!player.isDealer && <Text style={styles.chips}>${player.chips}</Text>}
            </View>

            <Hand
                cards={displayHand}
                isPlayer={!player.isBot && !player.isDealer}
                playerIndex={
                    player.isDealer ? -1 :
                        player.id === 'p1' ? 0 :
                            player.id === 'b1' ? 1 :
                                player.id === 'b2' ? 2 : 3
                }
                totalPlayers={5} // Player + 3 Bots + Dealer
            />

            <View style={styles.scoreContainer}>
                {/* Hide score for bots if cards are hidden */}
                <Text style={styles.score}>
                    {player.isBot && !player.isDealer ? '?' : player.score}
                </Text>
            </View>

            {player.status !== 'playing' && player.status !== 'waiting' && (
                <View style={[
                    styles.statusBadge,
                    player.status === 'bust' ? styles.bustBadge :
                        player.status === 'blackjack' ? styles.blackjackBadge :
                            styles.standBadge
                ]}>
                    <Text style={styles.statusText}>{player.status.toUpperCase()}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        padding: 8,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.3)',
        minWidth: 100,
    },
    activeContainer: {
        borderColor: '#ffd700',
        borderWidth: 2,
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 4,
    },
    name: {
        color: '#fff',
        fontWeight: 'bold',
        fontFamily: 'Courier',
        fontSize: 12,
    },
    chips: {
        color: '#ffd700',
        fontFamily: 'Courier',
        fontSize: 12,
    },
    scoreContainer: {
        marginTop: 4,
        backgroundColor: '#000',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    score: {
        color: '#fff',
        fontWeight: 'bold',
    },
    statusBadge: {
        position: 'absolute',
        top: '40%',
        backgroundColor: '#333',
        padding: 4,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#fff',
        zIndex: 10,
    },
    bustBadge: {
        backgroundColor: '#d32f2f',
    },
    blackjackBadge: {
        backgroundColor: '#7b1fa2',
    },
    standBadge: {
        backgroundColor: '#1976d2',
    },
    statusText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 10,
    },
});
