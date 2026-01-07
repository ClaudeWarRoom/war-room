import { Agent, PriceRecord, MarketCapRecord, TradingState } from './types';

export function checkGridStrategy(
  agent: Agent,
  currentMarketCap: number,
  state: TradingState
): boolean {
  // Buy when market cap drops 10% from last trade
  if (agent.lastTradeMarketCap === 0) {
    // First trade - always execute
    return true;
  }
  
  const dropPercentage = ((agent.lastTradeMarketCap - currentMarketCap) / agent.lastTradeMarketCap) * 100;
  
  // Buy at 10% drop intervals
  return dropPercentage >= 10;
}

export function checkMomentumStrategy(
  agent: Agent,
  currentMarketCap: number,
  state: TradingState
): boolean {
  if (state.marketCapHistory.length < 5) return false;
  
  // Get recent market cap average (last 5 readings)
  const last5MarketCaps = state.marketCapHistory.slice(-5).map(m => m.marketCap);
  const avgMarketCap = last5MarketCaps.reduce((a, b) => a + b, 0) / last5MarketCaps.length;
  
  // Buy if market cap rises 10%+ from recent average (catches pumps)
  const risePercentage = ((currentMarketCap - avgMarketCap) / avgMarketCap) * 100;
  return risePercentage >= 10;
}

export function checkMeanReversionStrategy(
  agent: Agent,
  currentMarketCap: number,
  state: TradingState
): boolean {
  if (state.marketCapHistory.length < 20) return false;
  
  // Get 20-period rolling average
  const last20MarketCaps = state.marketCapHistory.slice(-20).map(m => m.marketCap);
  const avgMarketCap = last20MarketCaps.reduce((a, b) => a + b, 0) / last20MarketCaps.length;
  
  // Buy if market cap drops 30%+ below rolling average
  const dropPercentage = ((avgMarketCap - currentMarketCap) / avgMarketCap) * 100;
  return dropPercentage >= 30;
}

export function shouldExecuteTrade(
  agent: Agent,
  currentMarketCap: number,
  state: TradingState
): boolean {
  // Check strategy condition
  switch (agent.strategy) {
    case 'grid':
      return checkGridStrategy(agent, currentMarketCap, state);
    case 'momentum':
      return checkMomentumStrategy(agent, currentMarketCap, state);
    case 'mean_reversion':
      return checkMeanReversionStrategy(agent, currentMarketCap, state);
    case 'finance':
      return false; // Finance agent doesn't trade
    default:
      return false;
  }
}