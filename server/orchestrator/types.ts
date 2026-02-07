/**
 * Orchestrator Type Definitions
 * 
 * Defines all types for the trading orchestrator including gate results,
 * execution state, decision records, and actor messaging.
 */

// ============================================================================
// DATA QUALITY GATE
// ============================================================================

export interface GateCheckResult {
  passed: boolean;
  reason: string | null;
  latency_ms: number;
  checks: {
    hasMetrics: boolean;
    latencyOk: boolean;
    spreadOk: boolean;
    obiDeepOk: boolean;
  };
}

export interface GatableMetrics {
  ts_event_ms: number;  // Binance event time
  latency_ms: number;
  obiDeep: number;
  spread_pct: number;
  // Other metrics available...
}

// ============================================================================
// EXECUTION STATE (TESTNET SOURCE OF TRUTH)
// ============================================================================

export type PositionSide = 'LONG' | 'SHORT' | null;

export interface ExecutionPosition {
  side: PositionSide;
  quantity: number;
  entryPrice: number;
  markPrice: number;
  unrealizedPnlPercent: number; // e.g., 0.15 = +0.15%
  leverage: number;
}

export interface ExecutionState {
  // Position state (from ACCOUNT_UPDATE)
  position: ExecutionPosition | null;
  
  // Order state
  openOrders: Map<string, {
    orderId: number;
    symbol: string;
    side: 'BUY' | 'SELL';
    type: 'MARKET' | 'LIMIT';
    quantity: number;
    price: number;
    status: 'NEW' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELED';
    timestamp_ms: number;
  }>; 

  // Operational state
  halted: boolean;
  haltReason: string | null;
  haltUntil_ms: number;

  // Entry order tracking
  hasOpenEntryOrder: boolean;
  lastEntryOrderId: string | null;

  // Account state
  availableBalance: number;
  totalWalletBalance: number;
  totalUnrealizedPnL: number;

  // Risk
  riskBudget: number;  // availableBalance * RISK_PER_TRADE_PERCENT / 100

  // Cooldown
  cooldown_until_ms: number;

  // Add count in current session
  addCount: number;
  lastAddTime_ms: number;

  // Exit signal state
  peakPnLPercent: number;  // Tracks highest unrealizedPnL %
  lastExitTime_ms: number;
}

// ============================================================================
// DECISION OUTPUT
// ============================================================================

export type DecisionType = 
  | 'NO_ACTION'
  | 'ENTRY_PROBE'
  | 'ENTRY_SCALED'
  | 'ADD_POSITION'
  | 'EXIT_PROFIT_LOCK'
  | 'EXIT_REVERSAL'
  | 'EXIT_EMERGENCY';

export interface DecisionRecord {
  ts_event_ms: number;           // Event time from Binance
  ts_decision_ms: number;         // Local timestamp of decision
  symbol: string;
  type: DecisionType;
  
  // Entry decisions
  side?: 'LONG' | 'SHORT';
  probeQuantity?: number;
  leverage?: number;
  expectedPrice?: number;
  
  // Exit decisions
  exitPrice?: number;
  reason?: string;
  
  // Pre-decision state snapshot
  stateSnapshot: ExecutionState;
  
  // Gate result
  gate: GateCheckResult;
  
  // Justification
  metrics: {
    deltaZ: number;
    cvdSlope: number;
    pressure: number;  // OBI weighted
    liquidity: number;
    signal: number;    // aggregated buy/sell bias
  };
}

// ============================================================================
// EXECUTION EVENT (FROM TESTNET ACCOUNT)
// ============================================================================

export type ExecutionEventType =
  | 'ORDER_UPDATE'
  | 'TRADE_UPDATE'
  | 'ACCOUNT_UPDATE'
  | 'HALT_TRIGGERED'
  | 'RESUME_TRIGGERED';

export interface ExecutionEvent {
  type: ExecutionEventType;
  ts_event_ms: number;  // From Binance if available
  ts_arrival_ms: number;
  symbol: string;
  
  // ORDER_UPDATE specific
  orderId?: number;
  orderStatus?: string;
  
  // TRADE_UPDATE specific
  trade?: {
    price: number;
    quantity: number;
    commission: number;
    commissionAsset: string;
  };
  
  // ACCOUNT_UPDATE specific
  accountUpdate?: {
    position: ExecutionPosition | null;
    availableBalance: number;
    totalWalletBalance: number;
    totalUnrealizedPnL: number;
  };

  slippage?: {
    expectedPrice: number;
    actualPrice: number;
    slippagePercent: number;
    slippageAbsolute: number;
  };

  latency?: number;
}

// ============================================================================
// ACTOR MESSAGE
// ============================================================================

export type ActorMessageType =
  | 'INGEST_METRICS'
  | 'EXECUTION_EVENT'
  | 'SHUTDOWN';

export interface ActorMessage {
  type: ActorMessageType;
  payload: any;
  ts_ms: number;
}

// ============================================================================
// ORCHESTRATOR CONFIG
// ============================================================================

export interface OrchestratorConfig {
  symbol: string;

  // Gate thresholds
  MAX_LATENCY_MS: number;
  MAX_SPREAD_PCT: number;
  MIN_OBI_DEEP: number;

  // Position management
  RISK_PER_TRADE_PERCENT: number;
  MAX_LEVERAGE: number;
  MAX_ADD_COUNT: number;  // Max scale-in operations
  ADD_MIN_PNL_PERCENT: number;

  // Entry / Exit
  PROBE_RISK_PERCENT: number;  // % of risk budget for probe
  PROFIT_LOCK_THRESHOLD_PERCENT: number;
  PROFIT_LOCK_DRAWDOWN_PERCENT: number;

  // Cooldown
  COOLDOWN_MIN_MS: number;
  COOLDOWN_MAX_MS: number;

  // Execution
  TESTNET_API_KEY: string;
  TESTNET_API_SECRET: string;

  // Logging
  LOG_DIR: string;
}

// ============================================================================
// ACTOR STATE
// ============================================================================

export interface ActorState {
  symbol: string;
  config: OrchestratorConfig;
  
  executionState: ExecutionState;
  
  // Queue for ordered processing
  messageQueue: ActorMessage[];
  isProcessing: boolean;

  // For replay
  metricsLog: any[];
  executionLog: ExecutionEvent[];
  decisionLog: DecisionRecord[];
}