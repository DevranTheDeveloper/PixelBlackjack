import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withDelay,
    withSpring,
    withTiming,
    withSequence,
    SharedValue
} from 'react-native-reanimated';
import { Card as CardType } from '../types';
import { Card } from './Card';

interface HandProps {
    cards: CardType[];
    isPlayer?: boolean;
    playerIndex: number;
    totalPlayers: number;
}

const AnimatedCard = ({
    card,
    index,
    total,
    isPlayer,
    shakeValue,
    playerIndex
}: {
    card: CardType;
    index: number;
    total: number;
    isPlayer?: boolean;
    shakeValue: SharedValue<number>;
    playerIndex: number;
}) => {
    const isMainPlayer = playerIndex === 0;
    const isHit = index >= 2;

    // Logic:
    // Main Player Hit -> From Top (Slam), No Bounce
    // Everyone else OR Initial Deal -> From Deck, Smooth Slide

    const shouldUseSlam = isMainPlayer && isHit;

    // Coordinates
    // Deck Position (Relative)
    let deckX = 0;
    let deckY = 0;

    if (playerIndex === 0) { // Main Player
        deckX = 150; deckY = -500;
    } else if (playerIndex === -1) { // Dealer
        deckX = 100; deckY = 0;
    } else if (playerIndex === 1) { // Bot 1
        deckX = 300; deckY = -200;
    } else if (playerIndex === 2) { // Bot 2
        deckX = 100; deckY = -200;
    } else { // Bot 3
        deckX = -50; deckY = -200;
    }

    // Slam Position
    const slamStartY = -400;
    const slamStartScale = 2.5;

    const translateX = useSharedValue(shouldUseSlam ? 0 : deckX);
    const translateY = useSharedValue(shouldUseSlam ? slamStartY : deckY);
    const scale = useSharedValue(shouldUseSlam ? slamStartScale : 1);
    const rotate = useSharedValue(0);
    const opacity = useSharedValue(0);

    useEffect(() => {
        opacity.value = withTiming(1, { duration: 100 });

        if (shouldUseSlam) {
            // Slam from top, NO bounce (using timing with easing or high damping spring)
            // User requested "yaylanma efekti olmasın" -> Hard stop
            translateY.value = withTiming(0, { duration: 250 }); // Fast linear/ease-out
            scale.value = withTiming(1, { duration: 250 });
        } else {
            // Slide from deck
            translateX.value = withTiming(0, { duration: 400 });
            translateY.value = withTiming(0, { duration: 400 });
        }

        if (isPlayer) {
            // Fan effect calculation
            const angle = (index - (total - 1) / 2) * 5;

            // Rotate animation
            if (!shouldUseSlam) {
                rotate.value = withDelay(300, withTiming(angle, { duration: 200 }));
            } else {
                rotate.value = withDelay(200, withTiming(angle, { duration: 150 }));
            }

            const yOffset = Math.abs(index - (total - 1) / 2) * 5;
            setTimeout(() => {
                if (!shouldUseSlam) {
                    translateY.value = withTiming(yOffset, { duration: 200 });
                } else {
                    translateY.value = withTiming(yOffset, { duration: 150 });
                }
            }, shouldUseSlam ? 250 : 400);
        }
    }, [index, total, isPlayer, shouldUseSlam]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { translateX: translateX.value },
                { translateY: translateY.value },
                { scale: scale.value },
                { rotate: `${rotate.value + (isPlayer && shouldUseSlam ? shakeValue.value : 0)}deg` } // Shake only on Hit
            ],
            opacity: opacity.value,
            zIndex: index,
            marginLeft: index > 0 ? (isPlayer ? -40 : -30) : 0,
        };
    });

    return (
        <Animated.View style={animatedStyle}>
            <Card card={card} />
        </Animated.View>
    );
};

export const Hand: React.FC<HandProps> = ({ cards, isPlayer = false, playerIndex, totalPlayers }) => {
    const shakeValue = useSharedValue(0);
    const prevCardCount = useRef(cards.length);

    useEffect(() => {
        // Trigger shake only when a new card is added AND it's a HIT (index >= 2)
        // And only for player (controlled by isPlayer prop passed to AnimatedCard logic mostly, but shakeValue is shared)
        // Actually shakeValue is shared for the whole hand.
        // User said: "titreme efekti yalnızca oyuncunun hit atmasıyla olsun"

        if (isPlayer && cards.length > 2 && cards.length > prevCardCount.current) {
            shakeValue.value = withSequence(
                withTiming(3, { duration: 50 }),
                withTiming(-3, { duration: 50 }),
                withTiming(2, { duration: 50 }),
                withTiming(-2, { duration: 50 }),
                withTiming(0, { duration: 50 })
            );
        }
        prevCardCount.current = cards.length;
    }, [cards.length, isPlayer]);

    return (
        <View style={styles.hand}>
            {cards.map((card, index) => (
                <AnimatedCard
                    key={`${card.suit}-${card.rank}-${index}`}
                    card={card}
                    index={index}
                    total={cards.length}
                    isPlayer={isPlayer}
                    shakeValue={shakeValue}
                    playerIndex={playerIndex}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    hand: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 100, // Fixed height to contain fan
    },
});
