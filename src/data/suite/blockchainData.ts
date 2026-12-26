import type { TrackCatalog } from '../../shared/suiteTypes';

export const BLOCKCHAIN_TRACK: TrackCatalog = {
  id: 'blockchain',
  name: 'Blockchain & Smart Contracts',
  shortName: 'Blockchain',
  tagline: 'Cryptographic primitives, Proof-of-Stake finality, EVM gas mechanics, and battle-tested Solidity security.',
  description:
    'Engineer secure decentralized protocols from first principles: master Merkle proofs, PoS consensus finality, EVM storage layout and gas optimization, upgradeable access control patterns, and rigorous smart contract auditing.',
  lessons: [
    {
      id: 'bc-hashing-merkle-trees',
      trackId: 'blockchain',
      moduleGroup: 'Protocol Foundations',
      order: 1,
      title: 'Cryptographic Hashing & Merkle Trees',
      durationLabel: '22 min',
      summary:
        'Use collision-resistant hashes, digital signatures, and Merkle inclusion proofs to verify state compactly without trusting intermediaries.',
      chapters: [
        {
          id: 'bc-ch-1-1',
          title: 'Keccak-256, ECDSA Signatures, and Replay Protection',
          durationSec: 660,
          summary:
            'Understand cryptographic commitments, secp256k1 signature recovery, and EIP-712 structured typed data signing.',
          keyPoints: [
            'Ethereum uses Keccak-256 for transaction hashes, function selectors (first 4 bytes), and storage slot derivation.',
            'ECDSA on secp256k1 allows smart contracts to recover the signer address via ecrecover without storing public keys on-chain.',
            'Always guard against signature malleability (enforce lower-half s values via OpenZeppelin ECDSA) and cross-chain/contract replay using EIP-712 domain separators and nonces.',
            'Hash preimages with abi.encode instead of abi.encodePacked whenever hashing two or more dynamic types to prevent hash collision attacks.'
          ],
          transcript:
            'Cryptographic integrity starts with unambiguous commitments. Never sign raw concatenated bytes without domain separation: EIP-712 binds every off-chain signature to a specific chainId, verifyingContract address, and sequential nonce so a signature cannot be replayed across networks or forks.'
        },
        {
          id: 'bc-ch-1-2',
          title: 'Merkle Trees and Patricia Tries',
          durationSec: 660,
          summary:
            'Prove membership in millions of leaves with O(log N) proof size and understand Ethereum state tries.',
          keyPoints: [
            'A binary Merkle tree commits N leaves into a single 32-byte root; proving membership requires only log2(N) sibling hashes.',
            'Merkle airdrops and allowlists store just one 32-byte root on-chain instead of paying millions in gas to write every address.',
            'Double-hash leaf payloads (keccak256(bytes.concat(keccak256(abi.encode(addr, amount))))) to prevent second-preimage attacks against internal tree nodes.',
            'Ethereum organizes accounts, storage, transactions, and receipts in Modified Merkle Patricia Tries (and is migrating toward Verkle trees for smaller stateless proofs).'
          ],
          codeSnippet: {
            language: 'solidity',
            code: `function verifyLeaf(bytes32[] calldata proof, bytes32 root, bytes32 leaf)
    internal
    pure
    returns (bool)
{
    bytes32 computed = leaf;
    for (uint256 i = 0; i < proof.length; ++i) {
        bytes32 sibling = proof[i];
        computed = computed <= sibling
            ? keccak256(abi.encodePacked(computed, sibling))
            : keccak256(abi.encodePacked(sibling, computed));
    }
    return computed == root;
}`
          },
          transcript:
            'Merkle trees let light clients and smart contracts verify facts over massive datasets in a few kilobytes. Sorting each pair before hashing simplifies verification in Solidity, and double-hashing leaves guarantees an attacker cannot pass an internal node as a fake leaf.'
        }
      ],
      keyTakeaways: [
        'Use EIP-712 domain separators, nonces, and malleability-safe ECDSA libraries for all off-chain signatures.',
        'Avoid abi.encodePacked with multiple dynamic types to prevent hash collisions.',
        'Use Merkle roots with double-hashed leaves for O(log N) gas-efficient on-chain allowlists and claims.'
      ]
    },
    {
      id: 'bc-pos-consensus-finality',
      trackId: 'blockchain',
      moduleGroup: 'Protocol Foundations',
      order: 2,
      title: 'Proof-of-Stake Consensus & Finality',
      durationLabel: '24 min',
      summary:
        'Compare probabilistic Nakamoto consensus with Ethereum Gasper PoS, economic finality, slashing conditions, and MEV dynamics.',
      chapters: [
        {
          id: 'bc-ch-2-1',
          title: 'Slots, Epochs, LMD-GHOST, and Casper FFG Finality',
          durationSec: 720,
          summary:
            'Trace how Proof-of-Stake validators propose blocks, attest to head chains, and finalize checkpoints.',
          keyPoints: [
            'Ethereum PoS divides time into 12-second slots and 32-slot epochs (~6.4 minutes).',
            'LMD-GHOST provides fast fork-choice availability (choosing the heaviest attested subtree), while Casper FFG provides economic finality across two consecutive supermajority (>= 2/3 stake) epochs.',
            'Once a checkpoint is finalized, reverting it requires burning at least 1/3 of all staked ETH via provable slashing penalties.',
            'Under network partitions, Gasper favors liveness for recent blocks while pausing finality until 2/3 quorum reconnects.'
          ],
          transcript:
            'Unlike Proof-of-Work where finality is always probabilistic, Ethereum Proof-of-Stake combines a fast fork-choice rule with a BFT finality gadget. Bridges, exchanges, and high-value settlement protocols should wait for finalized epochs rather than just a single block confirmation.'
        },
        {
          id: 'bc-ch-2-2',
          title: 'Slashing, Inactivity Leak, and MEV Protection',
          durationSec: 720,
          summary:
            'Understand validator incentives, Proposer-Builder Separation (PBS), and protecting users from sandwich attacks.',
          keyPoints: [
            'Validators are slashed for equivocation (double-signing conflicting blocks or attestations) or surround votes, with correlation penalties scaling up if many validators misbehave simultaneously.',
            'If > 1/3 of validators go offline, the inactivity leak gradually drains offline stakes until online validators regain 2/3 supermajority and restore finality.',
            'Maximal Extractable Value (MEV) arises from transaction ordering power (arbitrage, liquidations, sandwiching).',
            'Protect DeFi users via tight slippage bounds (amountOutMin), transaction deadlines, and private orderflow / MEV-protected RPCs.'
          ],
          transcript:
            'Every public mempool transaction is visible to searchers before inclusion. If a swap omits a strict slippage floor or deadline, a searcher can front-run and back-run it in the same block, extracting the entire spread. Designing protocols to be MEV-aware is mandatory in modern Web3 engineering.'
        }
      ],
      keyTakeaways: [
        'Distinguish head-block inclusion from Casper FFG economic finality (~12.8 minutes on Ethereum).',
        'Correlation slashing and inactivity leaks align economic security against both Byzantine attacks and mass downtime.',
        'Always enforce user slippage bounds and deadlines to defend against mempool sandwiching.'
      ]
    },
    {
      id: 'bc-evm-gas-optimization',
      trackId: 'blockchain',
      moduleGroup: 'Smart Contract Engineering',
      order: 3,
      title: 'EVM Execution & Gas Optimization',
      durationLabel: '25 min',
      summary:
        'Master the EVM stack, 32-byte storage slots, cold vs warm SLOAD/SSTORE costs, EIP-1559 fees, and clean gas optimization.',
      chapters: [
        {
          id: 'bc-ch-3-1',
          title: 'EVM Architecture: Stack, Memory, Calldata, and Storage',
          durationSec: 750,
          summary:
            'Understand where data lives during contract execution and why storage writes dominate transaction gas.',
          keyPoints: [
            'The EVM is a 256-bit stack machine (max 1024 depth) with transient memory (quadratically priced expansion), read-only calldata, and persistent 32-byte storage slots.',
            'Cold SLOAD costs 2,100 gas (warm: 100 gas); writing a zero slot to non-zero (SSTORE) costs 20,000 gas, making storage access orders of magnitude pricier than arithmetic.',
            'EIP-1153 transient storage (TLOAD/TSTORE) costs 100 gas and clears automatically at transaction end, ideal for reentrancy locks.',
            'EIP-1559 splits fees into a burned baseFeePerGas (dynamically adjusted by block utilization) and a maxPriorityFeePerGas tip to the block proposer.'
          ],
          transcript:
            'Gas optimization is 90% storage architecture and 10% micro-tricks. A single unnecessary storage write costs as much as thousands of arithmetic opcodes. Keep read-only external function arrays in calldata, cache storage reads into local stack variables, and leverage transient storage for intra-transaction locks.'
        },
        {
          id: 'bc-ch-3-2',
          title: 'Struct Packing, Custom Errors, and Safe Gas Patterns',
          durationSec: 750,
          summary:
            'Apply high-leverage Solidity optimizations without sacrificing readability or safety.',
          keyPoints: [
            'Pack adjacent struct fields smaller than 32 bytes (e.g., uint128 + uint64 + uint48 + address? Careful: address is 20B, uint96 is 12B = exact 32B slot) to cut SLOAD/SSTORE counts.',
            'Use custom errors (error InsufficientBalance(uint256 have, uint256 want)) instead of revert strings to save deployment bytecode and runtime gas.',
            'Mark constants and constructor-assigned values as constant or immutable so they embed directly in bytecode instead of reading storage.',
            'Only use unchecked { ++i; } for bounded loop counters where overflow is mathematically impossible.'
          ],
          codeSnippet: {
            language: 'solidity',
            code: `// Packs cleanly into a single 32-byte storage slot (20 + 8 + 4 = 32 bytes)
struct DepositPosition {
    address owner;      // 20 bytes
    uint64  unlockTime; // 8 bytes
    uint32  tierId;     // 4 bytes
}

error ZeroAmount();
error LockActive(uint64 unlockTime);`
          },
          transcript:
            'Never trade security for a few dozen gas. Prioritize high-impact, clean optimizations: struct slot packing, immutable config variables, calldata parameters, custom errors, and minimizing redundant storage reads inside loops.'
        }
      ],
      keyTakeaways: [
        'Persistent storage (SSTORE/SLOAD) dominates EVM gas costs; pack structs into 32-byte slots and cache reads locally.',
        'Prefer calldata over memory for external read-only parameters, and use custom errors over revert strings.',
        'Use EIP-1153 transient storage for cheap reentrancy guards and intra-transaction state.'
      ]
    },
    {
      id: 'bc-solidity-patterns-access',
      trackId: 'blockchain',
      moduleGroup: 'Smart Contract Engineering',
      order: 4,
      title: 'Solidity Design Patterns & Access Control',
      durationLabel: '23 min',
      summary:
        'Architect modular contracts using Checks-Effects-Interactions, pull-over-push payments, RBAC + timelocks, and safe proxy upgrades.',
      chapters: [
        {
          id: 'bc-ch-4-1',
          title: 'CEI, Pull Payments, and Role-Based Access Control',
          durationSec: 690,
          summary:
            'Build defensive state transitions and multi-layered governance controls.',
          keyPoints: [
            'Follow Checks-Effects-Interactions (CEI): validate all preconditions, mutate internal state, and only then make external calls.',
            'Prefer pull-over-push payouts so a reverting or gas-griefing recipient contract can never brick batch distributions.',
            'Use AccessControl with separate least-privilege roles (PAUSER_ROLE, FEE_SETTER_ROLE, UPGRADER_ROLE) instead of a single almighty owner EOA.',
            'Gate sensitive admin actions behind a multisig + TimelockController (24h to 72h delay) so users can exit before parameter changes take effect.'
          ],
          transcript:
            'Centralized admin keys are a top cause of nine-figure protocol losses. Separating emergency pause roles from upgrade roles, requiring multisig approval, and enforcing transparent timelocks protect users even if a single operational key is compromised.'
        },
        {
          id: 'bc-ch-4-2',
          title: 'Upgradeable Proxies (UUPS / Transparent) and Storage Safety',
          durationSec: 690,
          summary:
            'Avoid storage slot collisions and uninitialized implementation exploits when building upgradeable contracts.',
          keyPoints: [
            'delegatecall executes implementation bytecode in the caller proxy storage context, so storage layout must remain strictly append-only across upgrades.',
            'UUPS (EIP-1822) places upgrade authorization inside the implementation contract, saving gas on every user call compared to Transparent proxies.',
            'Use ERC-7201 namespaced storage layouts to eliminate storage collision risk across deep inheritance hierarchies.',
            'Always call _disableInitializers() inside the implementation constructor so attackers cannot take over the bare implementation contract.'
          ],
          codeSnippet: {
            language: 'solidity',
            code: `abstract contract VaultBase is Initializable, UUPSUpgradeable, AccessControlUpgradeable {
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function _authorizeUpgrade(address newImplementation)
        internal
        override
        onlyRole(UPGRADER_ROLE)
    {}
}`
          },
          transcript:
            'Upgradeability is a double-edged sword: it lets teams patch bugs, but introduces storage collision and initializer takeover risks. Whenever immutability is viable, ship immutable core vaults; when upgrades are needed, enforce ERC-7201 storage namespaces, _disableInitializers(), and timelocked multisig governance.'
        }
      ],
      keyTakeaways: [
        'Enforce Checks-Effects-Interactions and pull-based withdrawals across all value-moving functions.',
        'Never leave upgradeable protocol control in a single EOA; pair multisigs with transparent timelocks.',
        'Protect proxy implementations with _disableInitializers() and ERC-7201 namespaced storage.'
      ]
    },
    {
      id: 'bc-security-auditing',
      trackId: 'blockchain',
      moduleGroup: 'Security & Verification',
      order: 5,
      title: 'Smart Contract Security & Auditing',
      durationLabel: '26 min',
      summary:
        'Defend against reentrancy, oracle manipulation, flash-loan exploits, rounding errors, and verify invariants with Foundry fuzzing.',
      chapters: [
        {
          id: 'bc-ch-5-1',
          title: 'Critical Vulnerability Classes in DeFi',
          durationSec: 780,
          summary:
            'Recognize and neutralize the exploit patterns behind most on-chain hacks.',
          keyPoints: [
            'Reentrancy (single-function, cross-function, and read-only view reentrancy): combine CEI with nonReentrant guards and avoid exposing stale state during external callbacks.',
            'Oracle manipulation: never price collateral from spot AMM reserves that can be moved atomically by a flash loan; use decentralized price feeds (Chainlink with staleness/sequencer checks) or manipulation-resistant TWAPs.',
            'ERC-4626 vault inflation (first-depositor attack): mitigate using virtual shares/assets offsets or burning dead shares on initialization.',
            'Precision and rounding: always round in favor of the protocol (round down payouts, round up debt/deposits) and handle non-standard ERC-20 tokens (fee-on-transfer, missing bool return via SafeERC20).'
          ],
          transcript:
            'Flash loans give any attacker hundreds of millions of dollars of uncollateralized capital within a single atomic transaction. Every invariant in your protocol must hold even when external pool prices, token balances, and liquidity ratios are wildly distorted mid-transaction.'
        },
        {
          id: 'bc-ch-5-2',
          title: 'Invariant Fuzzing, Static Analysis, and Audit Readiness',
          durationSec: 780,
          summary:
            'Prove protocol solvency across thousands of randomized call sequences before deploying to mainnet.',
          keyPoints: [
            'Unit tests verify happy paths, while Foundry stateful invariant fuzzing explores adversarial multi-user call sequences to break solvency properties.',
            'Define explicit mathematical invariants (e.g., sum(userShares) == totalSupply, vaultAssets >= sum(owedClaims), AMM k_after >= k_before).',
            'Run automated static analysis (Slither, Aderyn) in CI alongside differential and mainnet-fork tests.',
            'Complement pre-launch external audits with formal verification on core math, staged TVL caps, and post-launch bug bounties.'
          ],
          codeSnippet: {
            language: 'solidity',
            code: `// Foundry stateful invariant test ensuring vault solvency
function invariant_vaultAlwaysSolvent() public view {
    uint256 totalAssets = vault.totalAssets();
    uint256 totalLiabilities = handler.ghost_totalDeposited() - handler.ghost_totalWithdrawn();
    assertGe(totalAssets, totalLiabilities, "Vault became insolvent");
}`
          },
          transcript:
            'An audit is a checkpoint, not a substitute for engineering rigor. Protocols that survive mainnet combine strict CEI discipline, SafeERC20 wrappers, stale-oracle circuit breakers, and Foundry invariant fuzz suites that hammer protocol math across millions of randomized sequences.'
        }
      ],
      keyTakeaways: [
        'Never rely on spot AMM reserves as a price oracle; always verify Chainlink freshness and round bounds.',
        'Round integer division strictly in favor of protocol solvency and guard against ERC-4626 first-depositor inflation.',
        'Write Foundry stateful invariant tests to validate solvency under arbitrary adversarial transaction sequences.'
      ]
    }
  ],
  designQuestions: [
    {
      id: 'bc-design-amm',
      trackId: 'blockchain',
      title: 'Constant-Product Automated Market Maker',
      difficulty: 'Hard',
      category: 'DeFi Protocol Design',
      prompt:
        'Design a permissionless constant-product Automated Market Maker (x * y = k) supporting arbitrary ERC-20 pairs, LP share minting/burning, flash swaps, protocol fee accounting, and manipulation-resistant TWAP price oracles.',
      clarifyingQuestions: [
        {
          question: 'How should the protocol handle non-standard ERC-20 tokens (missing return values, rebasing, or fee-on-transfer)?',
          answer:
            'Use SafeERC20 for transfers and compute actual received amounts via balance-diff checks (balanceAfter - balanceBefore) rather than trusting input parameters.'
        },
        {
          question: 'Should users interact directly with the core Pair contract or through a stateless Router?',
          answer:
            'Keep Pair minimal, immutable, and singleton-style per token pair; place slippage checks, deadline enforcement, and multi-hop path routing in a stateless peripheral Router contract.'
        },
        {
          question: 'How do we prevent first-LP share inflation attacks?',
          answer:
            'Permanently lock MINIMUM_LIQUIDITY (e.g., 1,000 wei of LP tokens) to address(0xdead) during the very first mint.'
        }
      ],
      capacityEstimates: [
        'Swap gas target: < 110,000 gas per single-hop swap on Ethereum L1 (~25,000 gas on L2s).',
        'Storage layout per Pair: reserve0 (uint112) + reserve1 (uint112) + blockTimestampLast (uint32) packed into a single 32-byte slot.',
        'TWAP precision: UQ112x112 fixed-point cumulative price accumulators updated once per block on first interaction.',
        'Fee model: 0.30% swap fee retained in reserves (auto-compounding for LPs), optional 1/6th protocol fee minted lazily on liquidity events.'
      ],
      apiEndpoints: [
        'Factory.createPair(address tokenA, address tokenB) -> address pair (deterministic CREATE2 address)',
        'Router.swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, address[] path, address to, uint256 deadline) -> uint256[] amounts',
        'Pair.swap(uint256 amount0Out, uint256 amount1Out, address to, bytes data) (supports optimistic flash swaps via callback)',
        'Pair.mint(address to) -> uint256 liquidity / Pair.burn(address to) -> (uint256 amount0, uint256 amount1)'
      ],
      dataModel: [
        'Factory: mapping(address => mapping(address => address)) getPair (canonical sorted token0 < token1)',
        'Pair Core Slot: { uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast } (1 storage slot)',
        'TWAP State: { uint256 price0CumulativeLast, uint256 price1CumulativeLast, uint256 kLast }',
        'LP Token (ERC-20 + EIP-2612 Permit): fungible proportional claim on pool reserves'
      ],
      architectureDiagram: {
        title: 'Constant-Product AMM Protocol Architecture',
        nodes: [
          { id: 'trader', label: 'Trader / LP Wallet', sublabel: 'EIP-2612 Permit', x: 40, y: 145, kind: 'client' },
          { id: 'router', label: 'Stateless Router', sublabel: 'Slippage + Deadline', x: 195, y: 145, kind: 'gateway' },
          { id: 'factory', label: 'Pair Factory', sublabel: 'CREATE2 Registry', x: 365, y: 55, kind: 'service' },
          { id: 'pair', label: 'Immutable Pair Pool', sublabel: 'x * y >= k Invariant', x: 365, y: 185, kind: 'database' },
          { id: 'twap', label: 'TWAP Accumulator', sublabel: 'UQ112x112 Oracle', x: 545, y: 65, kind: 'cache' },
          { id: 'flash', label: 'Flash Swap Callback', sublabel: 'Atomic Repay Check', x: 545, y: 235, kind: 'service' },
          { id: 'indexer', label: 'Off-Chain Subgraph', sublabel: 'Swap & Sync Events', x: 640, y: 145, kind: 'queue' }
        ],
        edges: [
          { from: 'trader', to: 'router', label: 'Swap / Add LP' },
          { from: 'router', to: 'factory', label: 'Derive pair' },
          { from: 'router', to: 'pair', label: 'Transfer + swap()' },
          { from: 'pair', to: 'twap', label: '1st tx/block' },
          { from: 'pair', to: 'flash', label: 'Optional data' },
          { from: 'flash', to: 'pair', label: 'Repay + 0.3%' },
          { from: 'pair', to: 'indexer', label: 'Emit Sync/Swap' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'bc-des-1-ch1',
          title: 'Core/Periphery Separation and the Invariant Check',
          durationSec: 540,
          summary:
            'Keep the core Pair contract minimal and unbreakable while handling UX safely in the Router.',
          keyPoints: [
            'Core Pair holds assets and enforces the single ironclad rule: adjustedBalance0 * adjustedBalance1 >= reserve0 * reserve1 * 1000^2 after accounting for the 0.3% fee.',
            'Because Pair checks actual post-transfer balances, optimistic flash swaps work naturally: send output tokens first, invoke optional callback, then verify invariant at the end.',
            'CREATE2 deterministic addresses let the Router compute any Pair address off-chain or on-chain without an extra SLOAD to the Factory.',
            'A transient or storage reentrancy lock guards mint, burn, and swap against ERC-777 or callback reentrancy.'
          ],
          transcript:
            'Separating immutable Core pools from upgradeable Periphery routers minimizes the attack surface holding user funds. The Pair contract does not even care how tokens arrived; it simply measures actual balances before and after and reverts if the fee-adjusted x * y >= k invariant fails.'
        },
        {
          id: 'bc-des-1-ch2',
          title: 'TWAP Oracle Mechanics and Rounding Security',
          durationSec: 540,
          summary:
            'Prevent intra-block oracle manipulation and protect LPs from precision drain.',
          keyPoints: [
            'Update price0CumulativeLast and price1CumulativeLast using the previous block closing reserves before mutating reserves in the current block.',
            'Because closing reserves cannot be manipulated retroactively inside the current transaction, flash loans cannot skew a multi-block TWAP.',
            'Round LP share minting down (Math.min) and flash-swap fee repayment up so repeated micro-transactions can never siphon wei from the pool.',
            'Lock MINIMUM_LIQUIDITY on initial pool creation so an attacker cannot inflate 1 wei of LP share to astronomical value.'
          ],
          transcript:
            'Recording cumulative prices from the end of the previous block makes single-transaction flash-loan oracle manipulation impossible. Consumers compute average price over any window [t1, t2] by taking (cumulative_t2 - cumulative_t1) / (t2 - t1).'
        }
      ],
      tradeoffs: [
        'Constant-product (x * y = k) is simple, gas-efficient, and fungible across ERC-20 LPs, whereas concentrated liquidity (Uniswap v3) offers higher capital efficiency at the cost of active LP management and non-fungible positions.',
        'Locking 1,000 wei of initial LP shares permanently costs the pool creator a negligible dust amount but completely eliminates the first-depositor inflation vector.',
        'Supporting fee-on-transfer tokens requires balance-diff checks on every swap, adding minor gas overhead while preventing locked funds.'
      ]
    },
    {
      id: 'bc-design-multisig-vault',
      trackId: 'blockchain',
      title: 'Multi-Signature Treasury Vault',
      difficulty: 'Medium',
      category: 'Custody & Governance',
      prompt:
        'Design an on-chain M-of-N multi-signature treasury vault managing $500M+ in ETH and ERC-20 assets, supporting off-chain EIP-712 signature aggregation, spending limits, timelocked governance changes, and guardian emergency pause.',
      clarifyingQuestions: [
        {
          question: 'Should signers submit N separate on-chain approval transactions or aggregate signatures off-chain?',
          answer:
            'Aggregate EIP-712 signatures off-chain so only a single executor submits one on-chain transaction, saving M-1 transactions of gas and UX friction, while also allowing on-chain pre-approval hashes for smart-contract signers (EIP-1271).'
        },
        {
          question: 'How do we prevent a single compromised execution or malicious proposal from draining the entire treasury immediately?',
          answer:
            'Combine M-of-N threshold signatures with a mandatory timelock delay for large transfers or signer-set changes, plus a separate Guardian role that can cancel or pause queued transactions.'
        },
        {
          question: 'How should duplicate signer signatures in a single submission be prevented?',
          answer:
            'Require submitted signatures to be sorted strictly by ascending signer address (recoveredSigner > lastSigner), enforcing uniqueness in O(M) time with zero extra storage or hash map overhead.'
        }
      ],
      capacityEstimates: [
        'Typical configuration: 4-of-7 signers on hardware wallets across geographic jurisdictions.',
        'Execution gas: ~65,000 base gas + ~4,500 gas per ECDSA signature verification (~85,000 gas total for 4 signatures).',
        'Timelock tiers: Routine operational payouts (< $50k/day) execute via allowance module; treasury transfers (> $50k) require 48-hour timelock.',
        'Replay resistance: monotonic uint256 nonce + EIP-712 chainId + verifyingContract domain separator.'
      ],
      apiEndpoints: [
        'Vault.execTransaction(address to, uint256 value, bytes data, uint8 operation, uint256 nonce, bytes signatures) -> bool success',
        'Vault.queueTransaction(bytes32 txHash, uint256 eta) / Vault.cancelQueued(bytes32 txHash) (Guardian role)',
        'Vault.addOwnerWithThreshold(address owner, uint256 newThreshold) (only callable via self-call after multisig + timelock)'
      ],
      dataModel: [
        'OwnerSet: mapping(address => bool) isOwner + uint256 ownerCount + uint256 threshold (1 <= threshold <= ownerCount)',
        'ExecutionNonce: uint256 nonce (incremented BEFORE external call to block replay and reentrancy)',
        'QueuedTimelock: mapping(bytes32 => uint256) queuedEta (txHash -> earliest execution timestamp)',
        'AllowanceModule: mapping(address => DailyLimit) for scoped routine payouts without full treasury risk'
      ],
      architectureDiagram: {
        title: 'Multi-Sig Treasury Vault & Timelock Architecture',
        nodes: [
          { id: 'signers', label: 'Hardware Signers (M/N)', sublabel: 'EIP-712 Off-Chain', x: 40, y: 140, kind: 'client' },
          { id: 'coord', label: 'Tx Proposal Service', sublabel: 'Collect & Simulate', x: 195, y: 140, kind: 'gateway' },
          { id: 'vault', label: 'Multisig Vault Core', sublabel: 'ECDSA + EIP-1271', x: 375, y: 140, kind: 'service' },
          { id: 'timelock', label: 'Timelock Queue', sublabel: '48h Delay > $50k', x: 545, y: 60, kind: 'queue' },
          { id: 'guardian', label: 'Guardian Watcher', sublabel: 'Cancel / Pause', x: 545, y: 230, kind: 'service' },
          { id: 'assets', label: 'Treasury Assets', sublabel: 'ETH + ERC-20', x: 640, y: 140, kind: 'database' }
        ],
        edges: [
          { from: 'signers', to: 'coord', label: 'Sign EIP-712' },
          { from: 'coord', to: 'vault', label: 'Submit bundle' },
          { from: 'vault', to: 'timelock', label: 'Queue large tx' },
          { from: 'timelock', to: 'assets', label: 'Execute post-ETA' },
          { from: 'guardian', to: 'timelock', label: 'Cancel malicious' },
          { from: 'vault', to: 'assets', label: 'Small allowance' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'bc-des-2-ch1',
          title: 'EIP-712 Signature Verification and Sorted Uniqueness',
          durationSec: 540,
          summary:
            'Verify M distinct signers cleanly without storage bloat, replay bugs, or signature malleability.',
          keyPoints: [
            'Hash transaction fields (to, value, keccak256(data), operation, nonce) under EIP-712 domain separator including chainId and address(this).',
            'Increment nonce before performing the target call so a malicious target cannot re-enter execTransaction with the same signature bundle.',
            'Enforce currentOwner > lastOwner while iterating through packed 65-byte signatures to guarantee M unique authorized signers in O(M) gas.',
            'Support EIP-1271 isValidSignature so institutional smart-contract wallets can participate as signers alongside hardware EOAs.'
          ],
          transcript:
            'Sorted signature verification is an elegant Solidity idiom: by requiring signers to be ordered strictly ascending by address, a single comparison proves every signer is distinct without allocating memory arrays or touching storage.'
        },
        {
          id: 'bc-des-2-ch2',
          title: 'Defense in Depth: Timelocks, Simulation, and Guardian Veto',
          durationSec: 540,
          summary:
            'Protect a $500M treasury against blind-signing phishing and compromised signers.',
          keyPoints: [
            'Restrict delegatecall in execTransaction to an explicit allowlist of audited modules or disable it entirely to prevent arbitrary storage overwrites.',
            'Route high-value transfers and signer-rotation calls through a 48-hour Timelock so automated monitoring bots alert the team before funds move.',
            'Grant a separate Guardian multisig the narrow power to cancel queued proposals or pause execution, never to move funds.',
            'Require signers to simulate exact state diffs (Tenderly / Foundry fork) before signing on hardware devices.'
          ],
          transcript:
            'Even a 4-of-7 multisig can fall to coordinated UI spoofing if signers blind-sign a malicious delegatecall. Disabling arbitrary delegatecall, mandating transaction simulation, and enforcing a 48-hour timelock with guardian veto turn a catastrophic instant drain into a safely interceptable event.'
        }
      ],
      tradeoffs: [
        'Off-chain EIP-712 signature collection saves significant gas and keeps pending proposals private until execution, whereas on-chain approvals provide built-in public auditability of partial quorums.',
        'Strict sequential nonces simplify replay protection and guarantee execution order, but can cause head-of-line blocking if an earlier proposal stalls; allow explicit nonce-cancellation transactions.',
        'Adding a 48-hour timelock dramatically improves treasury security against key compromise, at the cost of slower reaction time for urgent liquidity operations (mitigated via scoped daily allowance modules).'
      ]
    }
  ],
  glossary: [
    {
      id: 'bc-gloss-1',
      term: 'EIP-712',
      category: 'Cryptography',
      definition: 'Ethereum standard for hashing and signing human-readable typed structured data bound to a domain separator (chainId and contract address) to prevent replay attacks.',
      example: 'Signing a gasless ERC-20 Permit or multisig transaction proposal on a hardware wallet.'
    },
    {
      id: 'bc-gloss-2',
      term: 'Merkle Proof',
      category: 'Cryptography',
      definition: 'A compact list of O(log N) sibling hashes proving that a specific leaf belongs to a Merkle tree committed by a single 32-byte root.',
      example: 'Claiming tokens from an airdrop contract that stores only one 32-byte Merkle root.'
    },
    {
      id: 'bc-gloss-3',
      term: 'Economic Finality',
      category: 'Consensus',
      definition: 'A state in Proof-of-Stake (Casper FFG) where reverting a finalized block requires at least one-third of all staked validators to be cryptographically slashed.',
      example: 'Waiting 2 epochs (~12.8 minutes) on Ethereum before crediting a large cross-chain bridge deposit.'
    },
    {
      id: 'bc-gloss-4',
      term: 'MEV (Maximal Extractable Value)',
      category: 'Consensus',
      definition: 'Profit extracted by block producers or searchers by reordering, inserting, or censoring transactions within a block.',
      example: 'Front-running and back-running a large DEX swap with loose slippage bounds (a sandwich attack).'
    },
    {
      id: 'bc-gloss-5',
      term: 'Checks-Effects-Interactions (CEI)',
      category: 'Security',
      definition: 'A smart contract pattern that validates preconditions first, updates all internal state second, and performs external calls last to prevent reentrancy.',
      example: 'Zeroing a user withdrawal balance before calling msg.sender.call{value: amount}("").'
    },
    {
      id: 'bc-gloss-6',
      term: 'Reentrancy',
      category: 'Security',
      definition: 'An exploit where an external contract called during execution calls back into the vulnerable contract before state updates complete.',
      example: 'Draining a vault by recursively invoking withdraw() from a fallback receive() hook.'
    },
    {
      id: 'bc-gloss-7',
      term: 'delegatecall',
      category: 'EVM',
      definition: 'An EVM opcode that executes target contract code inside the caller contract storage, msg.sender, and balance context.',
      example: 'UUPS and Transparent proxy contracts forwarding user calls to an implementation contract.'
    },
    {
      id: 'bc-gloss-8',
      term: 'TWAP Oracle',
      category: 'DeFi',
      definition: 'Time-Weighted Average Price computed from cumulative price accumulators over multiple blocks to resist single-transaction flash-loan manipulation.',
      example: 'Averaging Uniswap cumulative prices over a 30-minute window before pricing lending collateral.'
    },
    {
      id: 'bc-gloss-9',
      term: 'Transient Storage (EIP-1153)',
      category: 'EVM',
      definition: 'Cheap per-transaction key-value storage (TLOAD/TSTORE) that resets automatically at the end of every transaction.',
      example: 'Implementing a 100-gas reentrancy lock without paying 20,000 gas for persistent SSTORE.'
    },
    {
      id: 'bc-gloss-10',
      term: 'Invariant Fuzzing',
      category: 'Testing',
      definition: 'Stateful property-based testing that executes randomized sequences of contract calls to verify global invariants (such as solvency) never break.',
      example: 'Running 100,000 randomized Foundry deposit, swap, and withdraw sequences asserting pool k never decreases.'
    }
  ],
  quiz: [
    {
      id: 'bc-quiz-1',
      prompt: 'Why should you avoid abi.encodePacked when hashing two dynamic types like (string a, string b) in Solidity?',
      options: [
        'abi.encodePacked is deprecated in Solidity 0.8',
        'Concatenating dynamic types without length prefixes allows hash collisions (e.g., "ab"+"c" == "a"+"bc")',
        'It consumes 10x more gas than SSTORE',
        'It only works inside view functions'
      ],
      correctIndex: 1,
      explanation: 'abi.encodePacked omits length padding for adjacent dynamic types, allowing distinct inputs to produce identical byte streams and identical hashes.',
      topic: 'Cryptography'
    },
    {
      id: 'bc-quiz-2',
      prompt: 'What happens in Ethereum Casper FFG once a checkpoint reaches economic finality?',
      options: [
        'Any single validator can reorganize it if they mine a faster hash',
        'Reverting it requires at least 1/3 of all staked ETH to commit slashable equivocation',
        'Transactions inside it become free of gas',
        'It can still be reverted trivially in the next 12-second slot'
      ],
      correctIndex: 1,
      explanation: 'Finality requires two consecutive 2/3 supermajority epochs; finalizing a conflicting chain mathematically guarantees >= 1/3 of stake double-voted and gets slashed.',
      topic: 'PoS Consensus'
    },
    {
      id: 'bc-quiz-3',
      prompt: 'Which Solidity optimization typically yields the largest gas reduction in a high-frequency protocol?',
      options: [
        'Renaming variables to single-letter identifiers',
        'Packing related struct fields into fewer 32-byte storage slots and caching SLOADs in memory/stack',
        'Replacing uint256 loop counters with uint8 everywhere',
        'Adding extra events on every state read'
      ],
      correctIndex: 1,
      explanation: 'Persistent storage reads and writes (SLOAD/SSTORE) cost thousands of gas, so eliminating storage slots via struct packing and local caching has the biggest impact.',
      topic: 'EVM & Gas'
    },
    {
      id: 'bc-quiz-4',
      prompt: 'Why must an upgradeable proxy implementation call _disableInitializers() in its constructor?',
      options: [
        'To reduce proxy deployment bytecode by 50%',
        'To prevent an attacker from calling initialize() directly on the unproxied implementation contract and taking ownership of it',
        'To enable delegatecall across different blockchains',
        'To automatically upgrade all child proxies'
      ],
      correctIndex: 1,
      explanation: 'Leaving the bare implementation contract uninitialized allows an attacker to initialize it directly, potentially invoking selfdestruct or corrupting UUPS logic.',
      topic: 'Solidity Patterns'
    },
    {
      id: 'bc-quiz-5',
      prompt: 'Why is reading spot reserves directly from an AMM pool unsafe as a collateral price oracle?',
      options: [
        'AMM reserves are stored off-chain',
        'An attacker can borrow a flash loan, skew spot reserves in one transaction, borrow against inflated collateral, and repay the loan atomically',
        'Spot reserves always return zero during the first block',
        'EVM prohibits reading another contract storage'
      ],
      correctIndex: 1,
      explanation: 'Flash loans enable atomic intra-block manipulation of spot AMM balances; protocols should use Chainlink feeds (with freshness checks) or multi-block TWAPs.',
      topic: 'Smart Contract Security'
    },
    {
      id: 'bc-quiz-6',
      prompt: 'How does a constant-product AMM prevent the ERC-4626 / first-LP share inflation attack?',
      options: [
        'By disabling withdrawals for 30 days',
        'By permanently locking MINIMUM_LIQUIDITY (e.g., 1,000 wei of LP shares) to a burn address on the first mint',
        'By requiring KYC for the first depositor',
        'By rounding all LP mints upward'
      ],
      correctIndex: 1,
      explanation: 'Burning a small minimum liquidity floor on pool creation makes donating huge token amounts to inflate 1 wei of LP share economically prohibitive.',
      topic: 'AMM Design'
    },
    {
      id: 'bc-quiz-7',
      prompt: 'How can a multi-sig contract verify M distinct signers in O(M) gas without writing to storage?',
      options: [
        'By requiring submitted signatures to be sorted in strictly ascending order of recovered signer address',
        'By storing every signature in a permanent mapping',
        'By calling each signer contract externally',
        'By hashing all signatures together into one bytes32'
      ],
      correctIndex: 0,
      explanation: 'Checking recoveredSigner > lastSigner across sorted signatures guarantees every signer is unique with zero extra storage or nested loops.',
      topic: 'Multisig Vault'
    },
    {
      id: 'bc-quiz-8',
      prompt: 'What is the main advantage of EIP-1153 transient storage (TLOAD/TSTORE) for reentrancy guards?',
      options: [
        'It persists state permanently across blocks for free',
        'It costs ~100 gas and clears automatically at transaction end, avoiding expensive SSTORE writes',
        'It encrypts private keys on-chain',
        'It replaces the need for Checks-Effects-Interactions'
      ],
      correctIndex: 1,
      explanation: 'Transient storage behaves like cheap transaction-scoped state, eliminating the 20,000-gas cold SSTORE penalty for reentrancy locks.',
      topic: 'EVM & Gas'
    }
  ]
};
