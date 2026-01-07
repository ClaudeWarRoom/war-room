import { Connection, Keypair, VersionedTransaction } from '@solana/web3.js';
import bs58 from 'bs58';
import { config } from './config';

export const connection = new Connection(config.solanaRpcUrl, 'confirmed');

export function getKeypairFromPrivateKey(privateKey: string): Keypair {
  const decoded = bs58.decode(privateKey);
  return Keypair.fromSecretKey(decoded);
}

export async function getBalance(publicKey: string): Promise<number> {
  const balance = await connection.getBalance(new Keypair().publicKey);
  return balance / 1e9; // Convert lamports to SOL
}