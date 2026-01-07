import axios from 'axios';
import { Connection, VersionedTransaction } from '@solana/web3.js';
import { config } from './config';

const WSOL_MINT = 'So11111111111111111111111111111111111111112';

export async function getTokenPrice(tokenMint: string): Promise<number> {
  try {
    const response = await axios.get(`${config.jupiterApiUrl}/quote`, {
      params: {
        inputMint: WSOL_MINT,
        outputMint: tokenMint,
        amount: 1000000000, // 1 SOL in lamports
        slippageBps: 50,
      },
    });
    
    const outAmount = parseInt(response.data.outAmount);
    const inAmount = parseInt(response.data.inAmount);
    
    // Price = SOL amount / Token amount
    return inAmount / outAmount;
  } catch (e) {
    console.error('Error fetching price:', e);
    throw e;
  }
}

export async function swapSolToToken(
  connection: Connection,
  walletKeypair: any,
  tokenMint: string,
  solAmount: number
): Promise<string> {
  try {
    const lamports = Math.floor(solAmount * 1e9);
    
    // Get quote
    const quoteResponse = await axios.get(`${config.jupiterApiUrl}/quote`, {
      params: {
        inputMint: WSOL_MINT,
        outputMint: tokenMint,
        amount: lamports,
        slippageBps: 100,
      },
    });

    // Get swap transaction
    const swapResponse = await axios.post(`${config.jupiterApiUrl}/swap`, {
      quoteResponse: quoteResponse.data,
      userPublicKey: walletKeypair.publicKey.toString(),
      wrapAndUnwrapSol: true,
    });

    // Deserialize and sign transaction
    const swapTransactionBuf = Buffer.from(swapResponse.data.swapTransaction, 'base64');
    const transaction = VersionedTransaction.deserialize(swapTransactionBuf);
    transaction.sign([walletKeypair]);

    // Send transaction
    const signature = await connection.sendTransaction(transaction);
    await connection.confirmTransaction(signature, 'confirmed');

    return signature;
  } catch (e) {
    console.error('Error executing swap:', e);
    throw e;
  }
}