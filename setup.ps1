# Create project structure
New-Item -ItemType Directory -Force -Path "agif-trading-agents"
Set-Location "agif-trading-agents"
New-Item -ItemType Directory -Force -Path "src"

# Create package.json
@"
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
"@ | Out-File -FilePath "package.json" -Encoding UTF8

# Create .gitignore
@"
node_modules/
dist/
.env
*.log
.DS_Store
"@ | Out-File -FilePath ".gitignore" -Encoding UTF8

Write-Host "✅ Project structure created! Now copy the remaining files from the artifact."
Write-Host "📁 Location: $PWD"