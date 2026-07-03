#!/usr/bin/env node
/**
 * COTI Private Airdrop Agent — Account Setup
 * Creates wallet, gets starter grant, generates AES key
 */

import { ethers } from '@coti-io/coti-ethers';
import { getDefaultProvider, CotiNetwork } from '@coti-io/coti-ethers';
import fs from 'fs';

const COTI_RPC = 'https://testnet.coti.io/rpc';
const STARTER_GRANT_URL = 'https://starter-grant.coti.io';

async function main() {
  console.log('🚀 COTI Private Airdrop Agent — Setup\n');

  // Step 1: Create wallet
  console.log('📝 Step 1: Creating COTI wallet...');
  const wallet = ethers.Wallet.createRandom();
  const address = wallet.address;
  const privateKey = wallet.privateKey;
  
  console.log(`   Address: ${address}`);
  console.log(`   Private Key: ${privateKey}`);
  console.log('');

  // Step 2: Connect to COTI testnet
  console.log('🔗 Step 2: Connecting to COTI testnet...');
  const provider = getDefaultProvider(CotiNetwork.Testnet);
  const connectedWallet = wallet.connect(provider);
  console.log('   Connected!\n');

  // Step 3: Request starter grant
  console.log('💰 Step 3: Requesting starter grant...');
  try {
    const response = await fetch(`${STARTER_GRANT_URL}/api/grant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address })
    });
    const data = await response.json();
    if (data.transactionHash) {
      console.log(`   Grant received! TX: ${data.transactionHash}`);
      console.log(`   Amount: ${data.amountWei || '25 COTI'}`);
    } else {
      console.log('   Grant response:', JSON.stringify(data));
    }
  } catch (e) {
    console.log('   Starter grant request failed:', e.message);
    console.log('   You may need to fund manually via faucet');
  }
  console.log('');

  // Step 4: Generate AES key (onboarding)
  console.log('🔑 Step 4: Generating AES key (onboarding)...');
  try {
    await connectedWallet.generateOrRecoverAes();
    const aesKey = connectedWallet.getUserOnboardInfo()?.aesKey;
    console.log(`   AES Key: ${aesKey}`);
    console.log('   Onboarding complete!\n');
  } catch (e) {
    console.log('   AES key generation failed:', e.message);
    console.log('   Wallet may need COTI balance first\n');
  }

  // Save credentials
  const creds = {
    address,
    privateKey,
    network: 'testnet',
    rpc: COTI_RPC,
    createdAt: new Date().toISOString()
  };
  
  fs.writeFileSync('wallet.json', JSON.stringify(creds, null, 2));
  console.log('💾 Credentials saved to wallet.json');
  console.log('\n✅ Setup complete! Ready to deploy private tokens.');
}

main().catch(console.error);
