export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  suit: Suit;
  rank: Rank;
  value: number;
  isHidden?: boolean;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  score: number;
  isBot: boolean;
  isDealer: boolean;
  status: 'playing' | 'stand' | 'bust' | 'blackjack' | 'waiting' | 'surrender';
  chips: number;
  bet: number;
}

export type GameStatus = 'betting' | 'dealing' | 'playing' | 'dealerTurn' | 'finished';

export interface GameState {
  deck: Card[];
  players: Player[];
  dealer: Player;
  currentTurnIndex: number; // 0: Player, 1-3: Bots
  gameStatus: GameStatus;
  winnerIds: string[];

  // Actions
  startGame: () => void;
  hit: () => void;
  stand: () => void;
  resetGame: () => void;
  setupGame: (botCount: number) => void;
  placeBet: (amount: number) => void;
}
