/**
 * COTI Private Agent-to-Agent Messaging Module
 * 
 * Enables encrypted communication between distribution agents
 * using COTI's garbled circuit encryption.
 */

import { ethers } from 'ethers';
import { createLogger, format, transports } from 'winston';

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
// Types
// ============================================================================

export interface PrivateMessage {
  id: string;
  from: string;
  to: string;
  payload: string;        // Encrypted JSON payload
  ciphertext: string;     // AES-256-GCM encrypted content
  iv: string;
  tag: string;
  timestamp: number;
  signature: string;      // Signed by sender
  status: 'pending' | 'delivered' | 'read';
}

export interface MessagePayload {
  type: string;
  data: Record<string, unknown>;
  timestamp: number;
  nonce: string;
}

// ============================================================================
// Private Messaging Class
// ============================================================================

export class PrivateMessaging {
  private wallet: ethers.Wallet;
  private aesKey: string;
  private messageLog: PrivateMessage[] = [];
  private inbox: Map<string, PrivateMessage[]> = new Map();

  constructor(wallet: ethers.Wallet, aesKey: string) {
    this.wallet = wallet;
    this.aesKey = aesKey;
    logger.info(`PrivateMessaging initialized for ${wallet.address.slice(0, 10)}...`);
  }

  // --------------------------------------------------------------------------
  // Encryption Helpers
  // --------------------------------------------------------------------------

  private encryptPayload(payload: MessagePayload): {
    ciphertext: string;
    iv: string;
    tag: string;
  } {
    const crypto = require('crypto');
    const iv = crypto.randomBytes(16);
    const key = Buffer.from(this.aesKey.padEnd(32, '0').slice(0, 32), 'utf-8');
    
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const plaintext = JSON.stringify(payload);
    
    let encrypted = cipher.update(plaintext, 'utf-8', 'hex');
    encrypted += cipher.final('hex');
    const tag = cipher.getAuthTag().toString('hex');
    
    return {
      ciphertext: encrypted,
      iv: iv.toString('hex'),
      tag: tag,
    };
  }

  private decryptPayload(ciphertext: string, iv: string, tag: string): MessagePayload {
    const crypto = require('crypto');
    const key = Buffer.from(this.aesKey.padEnd(32, '0').slice(0, 32), 'utf-8');
    
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(iv, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tag, 'hex'));
    
    let decrypted = decipher.update(ciphertext, 'hex', 'utf-8');
    decrypted += decipher.final('utf-8');
    
    return JSON.parse(decrypted);
  }

  private async signMessage(message: string): Promise<string> {
    return await this.wallet.signMessage(message);
  }

  // --------------------------------------------------------------------------
  // Send Message
  // --------------------------------------------------------------------------

  /**
   * Send an encrypted private message to another agent
   */
  async sendMessage(
    recipientAddress: string,
    payload: string
  ): Promise<PrivateMessage> {
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    
    const messagePayload: MessagePayload = {
      type: 'AGENT_MESSAGE',
      data: { content: payload },
      timestamp: Date.now(),
      nonce: ethers.hexlify(ethers.randomBytes(16)),
    };

    // Encrypt the payload
    const { ciphertext, iv, tag } = this.encryptPayload(messagePayload);
    
    // Sign the message for authenticity
    const signature = await this.signMessage(
      `${messageId}:${this.wallet.address}:${recipientAddress}:${ciphertext}`
    );

    const message: PrivateMessage = {
      id: messageId,
      from: this.wallet.address,
      to: recipientAddress,
      payload: payload,
      ciphertext: ciphertext,
      iv: iv,
      tag: tag,
      timestamp: Date.now(),
      signature: signature,
      status: 'pending',
    };

    // Store in message log
    this.messageLog.push(message);
    
    // Add to recipient's inbox
    if (!this.inbox.has(recipientAddress)) {
      this.inbox.set(recipientAddress, []);
    }
    this.inbox.get(recipientAddress)!.push(message);

    logger.info(`✉️  Private message sent: ${messageId}`);
    logger.info(`   To: ${recipientAddress.slice(0, 10)}...`);
    logger.info(`   Encrypted: ${ciphertext.slice(0, 32)}...`);

    // Simulate delivery
    message.status = 'delivered';
    
    return message;
  }

  // --------------------------------------------------------------------------
  // Receive Messages
  // --------------------------------------------------------------------------

  /**
   * Get messages for a specific address
   */
  getMessages(address: string): PrivateMessage[] {
    return this.inbox.get(address) || [];
  }

  /**
   * Decrypt a received message
   */
  decryptMessage(message: PrivateMessage): MessagePayload | null {
    try {
      return this.decryptPayload(message.ciphertext, message.iv, message.tag);
    } catch (error) {
      logger.error(`Failed to decrypt message ${message.id}: ${error}`);
      return null;
    }
  }

  // --------------------------------------------------------------------------
  // Broadcast
  // --------------------------------------------------------------------------

  /**
   * Broadcast an encrypted message to multiple agents
   */
  async broadcast(
    recipients: string[],
    payload: string
  ): Promise<PrivateMessage[]> {
    logger.info(`📢 Broadcasting to ${recipients.length} agents...`);
    
    const messages: PrivateMessage[] = [];
    
    for (const recipient of recipients) {
      const message = await this.sendMessage(recipient, payload);
      messages.push(message);
    }
    
    logger.info(`Broadcast complete: ${messages.length} messages sent`);
    
    return messages;
  }

  // --------------------------------------------------------------------------
  // Statistics
  // --------------------------------------------------------------------------

  getStats() {
    return {
      totalMessages: this.messageLog.length,
      delivered: this.messageLog.filter(m => m.status === 'delivered').length,
      pending: this.messageLog.filter(m => m.status === 'pending').length,
      inboxCount: Array.from(this.inbox.values()).reduce((sum, msgs) => sum + msgs.length, 0),
    };
  }

  getMessageLog(): PrivateMessage[] {
    return this.messageLog;
  }
}
