# Claude Trading Agents

Multi-agent trading system for Solana using Jupiter DEX aggregator.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with your configuration:
```bash
cp .env.example .env
# Edit .env with your private keys and token mint
```

3. Build:
```bash
npm run build
```

4. Start:
```bash
npm start
```

## Usage

### Initialize Agents
```bash
curl -X POST http://localhost:5000/api/trading/initialize
```

### Enable Strategies
```bash
# Enable Alpha (Grid Trading - buys on 10% MC drops)
curl -X POST http://localhost:5000/api/trading/strategy/1/enable \
  -H "Content-Type: application/json" \
  -d '{"enabled": true}'

# Enable Beta (Momentum - buys on 10%+ MC rises)
curl -X POST http://localhost:5000/api/trading/strategy/2/enable \
  -H "Content-Type: application/json" \
  -d '{"enabled": true}'

# Enable Charlie (Mean Reversion - buys on 30%+ MC dips)
curl -X POST http://localhost:5000/api/trading/strategy/3/enable \
  -H "Content-Type: application/json" \
  -d '{"enabled": true}'
```

### Start Trading
```bash
curl -X POST http://localhost:5000/api/trading/start
```

### Check Status
```bash
curl http://localhost:5000/api/trading/status
```

### View Balances
```bash
curl http://localhost:5000/api/trading/balances
```

### Stop Trading
```bash
curl -X POST http://localhost:5000/api/trading/stop
```

## Strategies - Market Cap Movement Triggers

Each agent monitors market cap percentage changes and triggers buys:

- **Alpha (Grid Trading)**: Buys when market cap drops **10%** from last trade
- **Beta (Momentum Trading)**: Buys when market cap rises **10%+** from recent average (catches pumps)
- **Charlie (Mean Reversion)**: Buys when market cap drops **30%+** below 20-period rolling average
- **Finance**: Management only (no trading)

Market cap is monitored every 30 seconds via Helius API.

## Architecture

- Express API server
- Jupiter DEX integration for swaps
- Solana Web3.js for blockchain interaction
- TypeScript for type safety

- Configurable trading intervals and cooldowns
