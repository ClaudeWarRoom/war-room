export interface Agent {
  id: number;
  name: string;
  strategy: 'grid' | 'momentum' | 'mean_reversion' | 'finance';
  privateKey: string;
  enabled: boolean;
  lastTradeMarketCap: number;
  lastTradeTime: number;
}

export interface PriceRecord {
  timestamp: number;
  price: number;
}

export interface MarketCapRecord {
  timestamp: number;
  marketCap: number;
}

export interface TradeRecord {
  timestamp: number;
  agentId: number;
  agentName: string;
  price: number;
  amountSol: number;
  amountToken: number;
  txSignature: string;
}

export interface TradingState {
  isRunning: boolean;
  priceHistory: PriceRecord[];
  marketCapHistory: MarketCapRecord[];
  trades: TradeRecord[];
  lastGridLevels: number[];
}