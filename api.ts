import express from 'express';
import cors from 'cors';
import { agents, config } from './config';
import { 
  initializeAgents, 
  startTrading, 
  stopTrading, 
  tradingState,
  getCurrentMarketCap 
} from './trading';
import { connection } from './solana';
import { PublicKey } from '@solana/web3.js';
import bs58 from 'bs58';

const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/trading/initialize', (req, res) => {
  try {
    initializeAgents();
    res.json({ success: true, message: 'Agents initialized' });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/trading/start', (req, res) => {
  try {
    startTrading();
    res.json({ success: true, message: 'Trading started' });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/trading/stop', (req, res) => {
  try {
    stopTrading();
    res.json({ success: true, message: 'Trading stopped' });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/trading/strategy/:agentId/enable', (req, res) => {
  try {
    const agentId = parseInt(req.params.agentId);
    const { enabled } = req.body;
    
    const agent = agents.find(a => a.id === agentId);
    if (!agent) {
      return res.status(404).json({ success: false, error: 'Agent not found' });
    }
    
    agent.enabled = enabled;
    res.json({ success: true, agent });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/trading/status', (req, res) => {
  res.json({
    isRunning: tradingState.isRunning,
    currentMarketCap: getCurrentMarketCap(),
    agents: agents.map(a => ({
      id: a.id,
      name: a.name,
      strategy: a.strategy,
      enabled: a.enabled,
      lastTradeMarketCap: a.lastTradeMarketCap,
    })),
    priceHistoryCount: tradingState.priceHistory.length,
    marketCapHistoryCount: tradingState.marketCapHistory.length,
    tradesCount: tradingState.trades.length,
  });
});

app.get('/api/trading/balances', async (req, res) => {
  try {
    const balances = await Promise.all(
      agents.map(async agent => {
        if (!agent.privateKey) {
          return { id: agent.id, name: agent.name, sol: 0, error: 'No private key' };
        }
        
        try {
          const decoded = bs58.decode(agent.privateKey);
          const publicKey = new PublicKey(decoded.slice(32));
          const lamports = await connection.getBalance(publicKey);
          
          return {
            id: agent.id,
            name: agent.name,
            sol: lamports / 1e9,
          };
        } catch (e: any) {
          return { id: agent.id, name: agent.name, sol: 0, error: e.message };
        }
      })
    );
    
    res.json({ success: true, balances });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/trading/history', (req, res) => {
  res.json({
    priceHistory: tradingState.priceHistory.slice(-50),
    marketCapHistory: tradingState.marketCapHistory.slice(-50),
    trades: tradingState.trades.slice(-20),
    currentMarketCap: getCurrentMarketCap(),
  });
});

export default app;