/**
 * COTI Private Airdrop Dashboard
 * 
 * Express web dashboard for monitoring private distributions,
 * viewing encrypted/decrypted balances, and tracking history.
 */

import express from 'express';
import path from 'path';
import { createLogger, format, transports } from 'winston';
import type { PrivateAirdropAgent } from './agent';

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.colorize(),
    format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level}: ${message}`;
    })
  ),
  transports: [new transports.Console()],
});

// ============================================================================
// Dashboard Server
// ============================================================================

export async function startDashboard(agent: PrivateAirdropAgent, port: number): Promise<void> {
  const app = express();
  
  // Serve static files
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use(express.json());

  // --------------------------------------------------------------------------
  // API Routes
  // --------------------------------------------------------------------------

  /**
   * GET /api/status — Agent status
   */
  app.get('/api/status', (_req, res) => {
    res.json(agent.getStatus());
  });

  /**
   * GET /api/distributions — Distribution history
   */
  app.get('/api/distributions', (_req, res) => {
    const distributions = agent.getDistributions();
    res.json(distributions.map(d => ({
      id: d.id,
      tokenAddress: d.tokenAddress,
      recipientCount: d.recipients.length,
      totalAmount: d.totalAmount.toString(),
      status: d.status,
      timestamp: d.timestamp,
      txHashCount: d.txHashes.length,
    })));
  });

  /**
   * GET /api/balances/encrypted — All encrypted balances
   */
  app.get('/api/balances/encrypted', (_req, res) => {
    const balances = agent.getAllEncryptedBalances();
    const result: Record<string, unknown> = {};
    
    balances.forEach((encrypted, address) => {
      result[address] = {
        ciphertext: encrypted.ciphertext.slice(0, 64) + '...',
        iv: encrypted.iv,
        tag: encrypted.tag,
        owner: encrypted.owner,
      };
    });
    
    res.json(result);
  });

  /**
   * GET /api/balances/decrypted — All decrypted balances (requires auth in production)
   */
  app.get('/api/balances/decrypted', (_req, res) => {
    const balances = agent.getAllEncryptedBalances();
    const result: Record<string, unknown> = {};
    
    balances.forEach((encrypted, address) => {
      const decrypted = agent.getDecryptedBalance(address);
      result[address] = {
        encrypted: encrypted.ciphertext.slice(0, 32) + '...',
        decrypted: decrypted,
        owner: encrypted.owner,
      };
    });
    
    res.json(result);
  });

  /**
   * GET /api/balance/:address — Specific address balance
   */
  app.get('/api/balance/:address', (req, res) => {
    const { address } = req.params;
    const encrypted = agent.getEncryptedBalance(address);
    const decrypted = agent.getDecryptedBalance(address);
    
    if (!encrypted) {
      res.json({ address, found: false });
      return;
    }
    
    res.json({
      address,
      found: true,
      encrypted: {
        ciphertext: encrypted.ciphertext.slice(0, 64) + '...',
        iv: encrypted.iv,
        tag: encrypted.tag,
      },
      decrypted: decrypted,
    });
  });

  /**
   * POST /api/distribute — Trigger a new distribution
   */
  app.post('/api/distribute', async (req, res) => {
    try {
      const { recipients } = req.body;
      
      if (!recipients || !Array.isArray(recipients)) {
        res.status(400).json({ error: 'Invalid recipients array' });
        return;
      }

      const result = await agent.distributePrivate(recipients);
      res.json({
        success: true,
        distributionId: result.id,
        recipientCount: result.recipients.length,
        totalAmount: result.totalAmount.toString(),
      });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  /**
   * GET /api/privacy-demo — Show encrypted vs decrypted comparison
   */
  app.get('/api/privacy-demo', (_req, res) => {
    const balances = agent.getAllEncryptedBalances();
    const demo: Array<{
      address: string;
      encryptedBalance: string;
      decryptedBalance: string;
      privacyNote: string;
    }> = [];
    
    balances.forEach((encrypted, address) => {
      const decrypted = agent.getDecryptedBalance(address);
      demo.push({
        address: address,
        encryptedBalance: encrypted.ciphertext,
        decryptedBalance: decrypted || '0',
        privacyNote: 'On-chain data is fully encrypted. Only the key holder can decrypt.',
      });
    });
    
    res.json(demo);
  });

  // --------------------------------------------------------------------------
  // Start Server
  // --------------------------------------------------------------------------

  return new Promise((resolve) => {
    app.listen(port, '0.0.0.0', () => {
      logger.info(`🌐 Dashboard running at http://localhost:${port}`);
      logger.info(`   API: http://localhost:${port}/api/status`);
      logger.info(`   UI:  http://localhost:${port}/`);
      resolve();
    });
  });
}
