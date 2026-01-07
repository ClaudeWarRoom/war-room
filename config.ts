import dotenv from 'dotenv';
import { Agent } from './types';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  solanaRpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  heliusApiKey: process.env.HELIUS_API_KEY || '',
  tokenMint: process.env.WAR_TOKEN_MINT || '',
  tradingIntervalMs: 30000, // 30 seconds
  jupiterApiUrl: 'https://quote-api.jup.ag/v6',
};

export const agents: Agent[] = [
  {
    id: 1,
    name: 'Alpha',
    strategy: 'grid',
    privateKey: process.env.AGENT_ALPHA_PRIVATE_KEY || '',
    enabled: false,
    lastTradeMarketCap: 0,
    lastTradeTime: 0,
  },
  {
    id: 2,
    name: 'Beta',
    strategy: 'momentum',
    privateKey: process.env.AGENT_BETA_PRIVATE_KEY || '',
    enabled: false,
    lastTradeMarketCap: 0,
    lastTradeTime: 0,
  },
  {
    id: 3,
    name: 'Charlie',
    strategy: 'mean_reversion',
    privateKey: process.env.AGENT_GAMMA_PRIVATE_KEY || '',
    enabled: false,
    lastTradeMarketCap: 0,
    lastTradeTime: 0,
  },
  {
    id: 4,
    name: 'Finance',
    strategy: 'finance',
    privateKey: process.env.AGENT_FINANCE_PRIVATE_KEY || '',
    enabled: false,
    lastTradeMarketCap: 0,
    lastTradeTime: 0,
  },
];