# 🛡️ COTI Private Airdrop Agent

> Automated private token distribution on COTI blockchain using garbled circuit encryption.

[![COTI Vibe Code Challenge](https://img.shields.io/badge/Built%20for-COTI%20Vibe%20Code%20Challenge-purple)](https://stay.coti.io/vibe-coding/)
[![Track](https://img.shields.io/badge/Track-Agent%20Automation-blue)](https://stay.coti.io/vibe-coding/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🎯 Prize Track

**Agent Automation** — 100,000 COTI (~$870)

This project demonstrates autonomous agent-driven private token distribution on the COTI blockchain, leveraging garbled circuits for encrypted balance privacy.

## ✨ Features

- **Private Token Distribution** — Distribute ERC20 tokens to multiple wallets with encrypted balances
- **Garbled Circuit Encryption** — All balances are encrypted using COTI's garbled circuit technology
- **Agent-to-Agent Messaging** — Private encrypted messaging between distribution agents
- **Real-time Dashboard** — Monitor distributions, view encrypted/decrypted balances, track history
- **Zero-Knowledge Privacy** — Recipients' balances remain private on-chain
- **Automated Workflows** — Agent autonomously handles deployment, minting, and distribution

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    COTI Private Airdrop Agent                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   Agent.ts   │───▶│  COTI Testnet│───▶│  Dashboard   │  │
│  │  (Main Loop) │    │  (Blockchain)│    │  (Express)   │  │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘  │
│         │                   │                    │          │
│         ▼                   ▼                    ▼          │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  Messaging   │    │   Garbled    │    │    Public    │  │
│  │   Module     │    │  Circuits    │    │    Assets    │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Encrypted Balance Layer                 │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐             │   │
│  │  │Wallet A │  │Wallet B │  │Wallet C │  ...         │   │
│  │  │🔒 100   │  │🔒 250   │  │🔒 500   │             │   │
│  │  └─────────┘  └─────────┘  └─────────┘             │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18
- COTI testnet wallet with test tokens
- AES key for encryption

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/coti-private-airdrop-agent.git
cd coti-private-airdrop-agent

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
nano .env
```

### Configuration

Edit `.env` with your settings:

```env
COTI_RPC=https://testnet.coti.io/rpc
PRIVATE_KEY=your_private_key_here
AES_KEY=your_aes_key_here
PORT=3000
```

### Running

```bash
# Start the agent
npm start

# Development mode with hot reload
npm run dev

# Run the dashboard only
npm run dashboard
```

## 📸 Screenshots

| Dashboard | Encrypted View | Distribution |
|-----------|---------------|--------------|
| ![Dashboard](screenshots/dashboard.png) | ![Encrypted](screenshots/encrypted.png) | ![Distribution](screenshots/distribution.png) |

> Screenshots coming soon — run the dashboard locally to see the live demo!

## 🛠️ Tech Stack

- **Blockchain**: COTI Testnet (garbled circuits)
- **SDK**: `@coti-io/coti-ethers`, `@coti-io/coti-sdk-typescript`
- **Backend**: Node.js, TypeScript, Express
- **Encryption**: AES-256, Garbled Circuits (COTI native)
- **Frontend**: Vanilla HTML/CSS/JS with modern design

## 📁 Project Structure

```
coti-private-airdrop-agent/
├── src/
│   ├── agent.ts          # Main agent logic
│   ├── messaging.ts      # Agent-to-agent messaging
│   └── dashboard.ts      # Express dashboard server
├── public/
│   └── index.html        # Landing page & dashboard UI
├── contracts/            # Solidity contracts (future)
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

## 🔐 How Privacy Works

1. **Token Deployment**: Agent deploys a private ERC20 contract on COTI
2. **Encrypted Minting**: Tokens are minted with encrypted amounts
3. **Private Distribution**: Each recipient receives tokens with garbled circuit-encrypted balances
4. **Viewing**: Only the balance owner (with their key) can decrypt and view their balance
5. **On-Chain**: All on-chain data remains encrypted — amounts, balances, transfers

## 🤝 Contributing

This is a hackathon project. Feel free to fork and extend!

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

**Built with ❤️ for the [COTI Vibe Code Challenge](https://stay.coti.io/vibe-coding/)**
