#!/bin/bash

# Create project structure
mkdir -p agif-trading-agents/src
cd agif-trading-agents

# Create package.json
cat > package.json << 'EOF'
{
  "name": "agif-trading-agents",
  "version": "1.0.0",
  "description": "Multi-agent trading system for Solana using Jupiter DEX aggregator",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts"
  },
  "dependencies": {
    "@solana/web3.js": "^1.87.6",
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "axios": "^1.6.2",
    "bs58": "^5.0.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.5",
    "typescript": "^5.3.3",
    "ts-node": "^10.9.2"
  }
}
EOF

# Create .gitignore
cat > .gitignore << 'EOF'
node_modules/
dist/
.env
*.log
.DS_Store
EOF

echo "✅ Project structure created!"
echo "📁 Location: $(pwd)"