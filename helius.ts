import axios from 'axios';
import { config } from './config';

interface TokenMetadata {
  marketCap: number;
  price: number;
  supply: number;
  holders: number;
}

export async function getTokenMarketCap(tokenMint: string): Promise<number> {
  try {
    // Use Helius DAS API to get token info
    const response = await axios.post(
      `https://mainnet.helius-rpc.com/?api-key=${config.heliusApiKey}`,
      {
        jsonrpc: '2.0',
        id: 'market-cap-check',
        method: 'getAsset',
        params: {
          id: tokenMint,
        },
      }
    );

    if (response.data.result) {
      const asset = response.data.result;
      
      // Get supply from on-chain data
      const supply = asset.token_info?.supply || 0;
      const decimals = asset.token_info?.decimals || 9;
      const actualSupply = supply / Math.pow(10, decimals);

      // Get current price from Jupiter
      const priceResponse = await axios.get(`${config.jupiterApiUrl}/quote`, {
        params: {
          inputMint: 'So11111111111111111111111111111111111111112', // WSOL
          outputMint: tokenMint,
          amount: 1000000000, // 1 SOL
          slippageBps: 50,
        },
      });

      const outAmount = parseInt(priceResponse.data.outAmount);
      const pricePerToken = 1000000000 / outAmount; // Price in SOL per token

      // Estimate SOL price at ~$100 (you can make this dynamic)
      const solPriceUsd = 100;
      const tokenPriceUsd = pricePerToken * solPriceUsd;

      // Calculate market cap
      const marketCap = actualSupply * tokenPriceUsd;

      return marketCap;
    }

    return 0;
  } catch (e) {
    console.error('Error fetching market cap from Helius:', e);
    // Fallback: estimate from price and supply
    return estimateMarketCapFallback(tokenMint);
  }
}

async function estimateMarketCapFallback(tokenMint: string): Promise<number> {
  try {
    // Get token supply from Solana RPC
    const response = await axios.post(config.solanaRpcUrl, {
      jsonrpc: '2.0',
      id: 1,
      method: 'getTokenSupply',
      params: [tokenMint],
    });

    const supply = response.data.result?.value?.uiAmount || 0;

    // Get price from Jupiter
    const priceResponse = await axios.get(`${config.jupiterApiUrl}/quote`, {
      params: {
        inputMint: 'So11111111111111111111111111111111111111112',
        outputMint: tokenMint,
        amount: 1000000000,
        slippageBps: 50,
      },
    });

    const outAmount = parseInt(priceResponse.data.outAmount);
    const pricePerToken = 1000000000 / outAmount;
    const solPriceUsd = 100;
    const tokenPriceUsd = pricePerToken * solPriceUsd;

    return supply * tokenPriceUsd;
  } catch (e) {
    console.error('Fallback market cap estimation failed:', e);
    return 0;
  }
}

export async function getTokenMetrics(tokenMint: string): Promise<TokenMetadata> {
  const marketCap = await getTokenMarketCap(tokenMint);
  
  // Get additional metrics from Helius
  try {
    const response = await axios.post(
      `https://mainnet.helius-rpc.com/?api-key=${config.heliusApiKey}`,
      {
        jsonrpc: '2.0',
        id: 'token-metrics',
        method: 'getAsset',
        params: {
          id: tokenMint,
        },
      }
    );

    const asset = response.data.result;
    const supply = asset.token_info?.supply || 0;
    const decimals = asset.token_info?.decimals || 9;
    const actualSupply = supply / Math.pow(10, decimals);

    return {
      marketCap,
      price: marketCap / actualSupply,
      supply: actualSupply,
      holders: 0, // Helius doesn't provide this directly in basic call
    };
  } catch (e) {
    return {
      marketCap,
      price: 0,
      supply: 0,
      holders: 0,
    };
  }
}