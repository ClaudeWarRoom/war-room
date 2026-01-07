import { Agent, TradingState, TradeRecord } from './types';
import { agents, config } from './config';
import { getTokenPrice, swapSolToToken } from './jupiter';
import { getTokenMarketCap } from './helius';
import { connection, getKeypairFromPrivateKey } from './solana';
import { shouldExecuteTrade } from './strategies';

export const tradingState: TradingState = {
  isRunning: false,
  priceHistory: [],
  marketCapHistory: [],
  trades: [],
  lastGridLevels: [],
};

let tradingInterval: NodeJS.Timeout | null = null;
let currentMarketCap = 0;

export function initializeAgents() {
  agents.forEach(agent => {
    if (!agent.privateKey) {
      console.warn(`Missing private key for ${agent.name}`);
    }
  });
}

export async function executeTrade(agent: Agent, currentPrice: number, marketCap: number): Promise<void> {
  try {
    console.log(`[${agent.name}] Executing trade at MC: $${marketCap.toFixed(2)}`);
    
    const keypair = getKeypairFromPrivateKey(agent.privateKey);
    const solAmount = 0.1; // Trade 0.1 SOL per trade
    
    const signature = await swapSolToToken(
      connection,
      keypair,
      config.tokenMint,
      solAmount
    );
    
    const trade: TradeRecord = {
      timestamp: Date.now(),
      agentId: agent.id,
      agentName: agent.name,
      price: currentPrice,
      amountSol: solAmount,
      amountToken: solAmount / currentPrice,
      txSignature: signature,
    };
    
    tradingState.trades.push(trade);
    
    // Update agent's last trade market cap for grid strategy
    agent.lastTradeMarketCap = marketCap;
    agent.lastTradeTime = Date.now();
    
    console.log(`[${agent.name}] Trade executed: ${signature}`);
  } catch (e) {
    console.error(`[${agent.name}] Trade failed:`, e);
  }
}

export async function tradingLoop() {
  try {
    // Fetch market cap from Helius
    currentMarketCap = await getTokenMarketCap(config.tokenMint);
    
    tradingState.marketCapHistory.push({
      timestamp: Date.now(),
      marketCap: currentMarketCap,
    });
    
    // Keep only last 100 market cap records
    if (tradingState.marketCapHistory.length > 100) {
      tradingState.marketCapHistory.shift();
    }
    
    console.log(`Current Market Cap: $${currentMarketCap.toFixed(2)}`);
    
    // Fetch current price
    const currentPrice = await getTokenPrice(config.tokenMint);
    
    tradingState.priceHistory.push({
      timestamp: Date.now(),
      price: currentPrice,
    });
    
    // Keep only last 100 price records
    if (tradingState.priceHistory.length > 100) {
      tradingState.priceHistory.shift();
    }
    
    console.log(`Current price: ${currentPrice}`);
    
    // Check each enabled agent
    for (const agent of agents) {
      if (agent.enabled && agent.strategy !== 'finance') {
        if (shouldExecuteTrade(agent, currentMarketCap, tradingState)) {
          let reason = '';
          switch (agent.strategy) {
            case 'grid':
              const dropPct = agent.lastTradeMarketCap > 0 
                ? ((agent.lastTradeMarketCap - currentMarketCap) / agent.lastTradeMarketCap) * 100 
                : 0;
              reason = `MC dropped ${dropPct.toFixed(2)}% (10% trigger)`;
              break;
            case 'momentum':
              const last5 = tradingState.marketCapHistory.slice(-5);
              const avg = last5.reduce((a, b) => a + b.marketCap, 0) / last5.length;
              const risePct = ((currentMarketCap - avg) / avg) * 100;
              reason = `MC rose ${risePct.toFixed(2)}% from avg (10% trigger)`;
              break;
            case 'mean_reversion':
              const last20 = tradingState.marketCapHistory.slice(-20);
              const avg20 = last20.reduce((a, b) => a + b.marketCap, 0) / last20.length;
              const dropPct20 = ((avg20 - currentMarketCap) / avg20) * 100;
              reason = `MC ${dropPct20.toFixed(2)}% below 20-period avg (30% trigger)`;
              break;
          }
          
          console.log(`[${agent.name}] TRIGGER: ${reason}`);
          await executeTrade(agent, currentPrice, currentMarketCap);
        }
      }
    }
  } catch (e) {
    console.error('Error in trading loop:', e);
  }
}

export function startTrading() {
  if (tradingState.isRunning) {
    return;
  }
  
  tradingState.isRunning = true;
  console.log('Starting trading loop...');
  
  tradingInterval = setInterval(tradingLoop, config.tradingIntervalMs);
  tradingLoop(); // Run immediately
}

export function stopTrading() {
  if (!tradingState.isRunning) {
    return;
  }
  
  tradingState.isRunning = false;
  
  if (tradingInterval) {
    clearInterval(tradingInterval);
    tradingInterval = null;
  }
  
  console.log('Stopped trading loop');
}

export function getCurrentMarketCap(): number {
  return currentMarketCap;
}