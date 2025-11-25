import { create } from 'zustand';
import { GameState, Player, Card, GameStatus } from '../types';
import { createDeck, calculateScore } from '../utils/deck';

interface GameStore extends GameState {
    startGame: () => void;
    resetGame: () => void;
    hit: () => void;
    stand: () => void;
    placeBet: (amount: number) => void;
    runBotTurns: () => Promise<void>;
}

const INITIAL_CHIPS = 1000;

const createPlayer = (id: string, name: string, isBot: boolean, isDealer: boolean = false): Player => ({
    id,
    name,
    hand: [],
    score: 0,
    isBot,
    isDealer,
    status: 'waiting',
    chips: isDealer ? 0 : INITIAL_CHIPS,
    bet: 0,
});

export const useGameStore = create<GameStore>((set, get) => ({
    deck: [],
    players: [
        createPlayer('p1', 'Player', false),
        createPlayer('b1', 'Bot 1', true),
        createPlayer('b2', 'Bot 2', true),
        createPlayer('b3', 'Bot 3', true),
    ],
    dealer: createPlayer('dealer', 'Dealer', false, true),
    currentTurnIndex: 0,
    gameStatus: 'betting',
    winnerIds: [],

    placeBet: (amount: number) => {
        set((state) => {
            const newPlayers = [...state.players];
            newPlayers[0].bet = amount;
            newPlayers[0].chips -= amount;
            // Bots place random bets
            for (let i = 1; i < newPlayers.length; i++) {
                const botBet = 50; // Fixed for now
                newPlayers[i].bet = botBet;
                newPlayers[i].chips -= botBet;
            }
            return { players: newPlayers, gameStatus: 'playing' }; // Auto start for now after bet
        });
        get().startGame();
    },

    setupGame: (botCount: number) => {
        const mainPlayer: Player = { id: 'p1', name: 'Player', hand: [], score: 0, chips: 1000, bet: 0, status: 'waiting', isBot: false, isDealer: false };
        const bots: Player[] = Array.from({ length: botCount }, (_, i) => ({
            id: `b${i + 1}`,
            name: `Bot ${i + 1}`,
            isBot: true,
            isDealer: false,
            hand: [],
            score: 0,
            chips: 1000,
            bet: 0,
            status: 'waiting'
        }));

        set({ players: [mainPlayer, ...bots], gameStatus: 'betting' });
    },

    startGame: async () => {
        const deck = createDeck();
        // Initialize empty hands for EXISTING players
        const players: Player[] = get().players.map(p => ({
            ...p,
            hand: [] as Card[],
            score: 0,
            status: 'playing',
            bet: p.bet || 100 // Ensure bet exists
        }));
        const dealer: Player = {
            ...get().dealer,
            hand: [] as Card[],
            score: 0,
            status: 'playing'
        };

        set({
            deck,
            players,
            dealer,
            currentTurnIndex: 0, // Player starts
            gameStatus: 'dealing', // Start with dealing status
            winnerIds: [],
        });

        // Deal cards sequentially with delay
        // Order: Player -> Bots... -> Dealer (Repeat 2x)
        const { players: currentPlayers } = get();
        const dealOrder = [...currentPlayers.map((_, i) => i), -1];

        for (let round = 0; round < 2; round++) {
            for (const playerIdx of dealOrder) {
                await new Promise(resolve => setTimeout(resolve, 500)); // Delay between cards

                const { deck: currentDeck, players: currentPlayers, dealer: currentDealer } = get();
                const newDeck = [...currentDeck];
                const card = newDeck.pop()!;

                if (playerIdx === -1) {
                    // Dealer
                    if (round === 1) card.isHidden = true;
                    const newDealer = { ...currentDealer, hand: [...currentDealer.hand, card] };
                    newDealer.score = calculateScore(newDealer.hand);
                    set({ dealer: newDealer, deck: newDeck });
                } else {
                    // Player or Bot
                    const newPlayers = [...currentPlayers];
                    newPlayers[playerIdx] = {
                        ...newPlayers[playerIdx],
                        hand: [...newPlayers[playerIdx].hand, card]
                    };
                    newPlayers[playerIdx].score = calculateScore(newPlayers[playerIdx].hand);
                    set({ players: newPlayers, deck: newDeck });
                }
            }
        }

        // Check for Blackjack after dealing
        const { players: finalPlayers } = get();
        const updatedPlayers = finalPlayers.map(p => {
            if (p.score === 21) return { ...p, status: 'blackjack' as const };
            return p;
        });

        // Set status to playing after dealing is done
        set({ players: updatedPlayers, gameStatus: 'playing' });

        // If main player has Blackjack, auto stand after a short delay
        if (updatedPlayers[0].score === 21) {
            setTimeout(() => {
                get().stand();
            }, 1000);
        }
    },

    resetGame: () => {
        set((state) => ({
            gameStatus: 'betting',
            currentTurnIndex: 0,
            winnerIds: [],
            players: state.players.map(p => ({ ...p, hand: [], score: 0, status: 'waiting', bet: 0 })),
            dealer: { ...state.dealer, hand: [], score: 0, status: 'waiting' },
        }));
    },

    hit: () => {
        const { deck, players, currentTurnIndex } = get();
        if (currentTurnIndex < 0 || currentTurnIndex >= players.length) return;

        const player = players[currentTurnIndex];
        const newDeck = [...deck];
        const card = newDeck.pop()!;

        const newHand = [...player.hand, card];
        const newScore = calculateScore(newHand);

        const newPlayers = [...players];
        newPlayers[currentTurnIndex] = {
            ...player,
            hand: newHand,
            score: newScore,
        };

        if (newScore > 21) {
            newPlayers[currentTurnIndex].status = 'bust';
            set({ deck: newDeck, players: newPlayers });
            get().stand(); // Auto stand if bust
        } else if (newScore === 21) {
            // Auto stand if 21
            set({ deck: newDeck, players: newPlayers });
            setTimeout(() => get().stand(), 500);
        } else {
            set({ deck: newDeck, players: newPlayers });
        }
    },

    stand: () => {
        const { players, currentTurnIndex } = get();
        if (currentTurnIndex < 0 || currentTurnIndex >= players.length) return;

        const newPlayers = [...players];
        if (newPlayers[currentTurnIndex].status === 'playing') {
            newPlayers[currentTurnIndex].status = 'stand';
        }

        set({ players: newPlayers });

        const nextIndex = currentTurnIndex + 1;
        if (nextIndex < players.length) {
            set({ currentTurnIndex: nextIndex });
            if (players[nextIndex].isBot) {
                get().runBotTurns();
            }
        } else {
            set({ currentTurnIndex: -1, gameStatus: 'dealerTurn' });
            setTimeout(() => {
                // Run dealer logic
                const { dealer, deck } = get();
                let currentDealer = { ...dealer };
                let currentDeck = [...deck];

                // Reveal hidden card
                if (currentDealer.hand.length > 1) {
                    currentDealer.hand[1].isHidden = false;
                }
                currentDealer.score = calculateScore(currentDealer.hand);

                // Dealer hits until 17
                while (currentDealer.score < 17) {
                    const card = currentDeck.pop()!;
                    currentDealer.hand.push(card);
                    currentDealer.score = calculateScore(currentDealer.hand);
                }

                if (currentDealer.score > 21) currentDealer.status = 'bust';
                else currentDealer.status = 'stand';

                set({ dealer: currentDealer, deck: currentDeck });

                // Calculate winners
                const winners: string[] = [];
                const finalPlayers = get().players;
                const dealerScore = currentDealer.score;

                finalPlayers.forEach(p => {
                    if (p.status === 'bust') return;
                    if (p.status === 'blackjack' && dealerScore !== 21) {
                        winners.push(p.id);
                        // Payout 3:2
                        p.chips += p.bet * 2.5;
                    } else if (currentDealer.status === 'bust') {
                        winners.push(p.id);
                        p.chips += p.bet * 2;
                    } else if (p.score > dealerScore) {
                        winners.push(p.id);
                        p.chips += p.bet * 2;
                    } else if (p.score === dealerScore) {
                        // Push
                        p.chips += p.bet;
                    }
                });

                set({ winnerIds: winners, gameStatus: 'finished', players: [...finalPlayers] });
            }, 1000);
        }
    },

    runBotTurns: async () => {
        const { players, currentTurnIndex } = get();
        if (currentTurnIndex < 0 || currentTurnIndex >= players.length) return;

        const bot = players[currentTurnIndex];
        if (!bot.isBot) return;

        // Simple delay for "thinking"
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Re-check index after delay because game state might have changed
        const { currentTurnIndex: newIndex, players: currentPlayers } = get();
        if (newIndex !== currentTurnIndex) return;

        // Simple AI
        // Hit if score < 17
        if (bot.score < 17) {
            get().hit();
            // Check if still playing (didn't bust), then recurse
            const { players: updatedPlayers } = get();
            if (updatedPlayers[currentTurnIndex].status === 'playing') {
                get().runBotTurns();
            }
        } else {
            get().stand();
        }
    }
}));
