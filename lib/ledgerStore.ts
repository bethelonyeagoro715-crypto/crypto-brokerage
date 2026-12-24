"use client";

import { useSyncExternalStore } from "react";

export type TxStatus = "Pending" | "Approved" | "Failed" | "Completed";

export type DepositStatus = "Pending" | "Approved" | "Failed";
export type WithdrawalStatus = "Pending" | "Approved" | "Failed";

export interface DepositItem {
  id: string;
  asset: string;
  amount: number;
  network: string;
  status: DepositStatus;
  date: string;
}

export interface WithdrawalItem {
  id: string;
  asset: string;
  amount: number;
  destination: string;
  status: WithdrawalStatus;
  date: string;
}

export interface SubscriptionItem {
  id: string;
  plan: string;
  asset: string;
  amount: number;
  apy: string;
  earned: number;
  status: "Active" | "Completed";
  date: string;
}

export interface FundsLogItem {
  id: string;
  direction: "In" | "Out";
  category:
    | "Deposit"
    | "Withdrawal"
    | "Subscription"
    | "Earning"
    | "Referral"
    | "Trade"
    | "Adjustment";
  description: string;
  asset: string;
  amount: number;
  balanceAfter: number;
  status: TxStatus;
  date: string;
  reference?: string;
}

export interface TransactionItem {
  id: string;
  category:
    | "Deposit"
    | "Withdrawal"
    | "Subscription"
    | "Trade"
    | "Referral"
    | "Fee"
    | "Earning"
    | "Adjustment";
  asset: string;
  amount: number;
  fee: number;
  reference: string;
  details: string;
  status: TxStatus;
  date: string;
}

export interface ReferralItem {
  id: string;
  name: string;
  email: string;
  joined: string;
  commission: number;
  status: "Active" | "Pending";
}

export interface LedgerState {
  walletBalance: number;
  deposits: DepositItem[];
  withdrawals: WithdrawalItem[];
  subscriptions: SubscriptionItem[];
  fundsLog: FundsLogItem[];
  transactions: TransactionItem[];
  referrals: ReferralItem[];
}

const STORAGE_KEY = "admerce_ledger_v2";
const EVENT_NAME = "admerce-ledger";

const initialLedger: LedgerState = {
  walletBalance: 12450.75,
  deposits: [
    { id: "DEP-1042", asset: "USDT", amount: 2500, network: "TRC-20", status: "Approved", date: "Dec 19, 2026" },
    { id: "DEP-1043", asset: "BTC", amount: 0.075, network: "Bitcoin", status: "Pending", date: "Dec 22, 2026" },
    { id: "DEP-0998", asset: "ETH", amount: 0.5, network: "ERC-20", status: "Failed", date: "Dec 10, 2026" },
  ],
  withdrawals: [
    { id: "WD-90412", asset: "USDT", amount: 1200, destination: "0x71C...89A2", status: "Approved", date: "Dec 18, 2026" },
    { id: "WD-90455", asset: "ETH", amount: 0.45, destination: "0x3A9...4F10", status: "Pending", date: "Dec 22, 2026" },
    { id: "WD-90321", asset: "BTC", amount: 0.02, destination: "bc1q...9xL2", status: "Failed", date: "Dec 09, 2026" },
  ],
  subscriptions: [
    { id: "SUB-301", plan: "BTC Yield Vault", asset: "BTC", amount: 1500, apy: "12.5% APY", earned: 142.5, status: "Active", date: "Nov 28, 2026" },
    { id: "SUB-305", plan: "USDT Stable Pool", asset: "USDT", amount: 3000, apy: "8.2% APY", earned: 86.0, status: "Active", date: "Dec 05, 2026" },
  ],
  fundsLog: [
    { id: "FL-501", direction: "In", category: "Deposit", description: "USDT TRC-20 Deposit", asset: "USDT", amount: 2500, balanceAfter: 2500, status: "Completed", date: "Dec 19, 2026", reference: "DEP-1042" },
    { id: "FL-502", direction: "Out", category: "Subscription", description: "BTC Yield Vault allocation", asset: "USD", amount: 1500, balanceAfter: 1000, status: "Completed", date: "Nov 28, 2026", reference: "SUB-301" },
    { id: "FL-503", direction: "In", category: "Earning", description: "USDT Stable Pool yield payout", asset: "USDT", amount: 86, balanceAfter: 1086, status: "Completed", date: "Dec 20, 2026", reference: "SUB-305" },
    { id: "FL-504", direction: "Out", category: "Withdrawal", description: "USDT withdrawal to 0x71C...89A2", asset: "USDT", amount: 1200, balanceAfter: 1200, status: "Completed", date: "Dec 18, 2026", reference: "WD-90412" },
    { id: "FL-505", direction: "Out", category: "Withdrawal", description: "ETH withdrawal to 0x3A9...4F10 (pending review)", asset: "ETH", amount: 0.45, balanceAfter: 1200, status: "Pending", date: "Dec 22, 2026", reference: "WD-90455" },
  ],
  transactions: [
    { id: "TX-9001", category: "Deposit", asset: "USDT", amount: 2500, fee: 0, reference: "DEP-1042", details: "TRC-20 wallet deposit", status: "Completed", date: "Dec 19, 2026" },
    { id: "TX-9002", category: "Subscription", asset: "BTC", amount: 1500, fee: 7.5, reference: "SUB-301", details: "BTC Yield Vault subscription", status: "Completed", date: "Nov 28, 2026" },
    { id: "TX-9003", category: "Withdrawal", asset: "USDT", amount: 1200, fee: 1, reference: "WD-90412", details: "External wallet 0x71C...89A2", status: "Completed", date: "Dec 18, 2026" },
    { id: "TX-9004", category: "Referral", asset: "USD", amount: 120, fee: 0, reference: "REF-1", details: "Commission from Daniel K.", status: "Completed", date: "Dec 14, 2026" },
    { id: "TX-9005", category: "Trade", asset: "BTC/USD", amount: 500, fee: 2.5, reference: "TRD-771", details: "Quick Trade BUY 5x (5 Minutes)", status: "Completed", date: "Dec 21, 2026" },
    { id: "TX-9006", category: "Fee", asset: "USD", amount: 2.5, fee: 0, reference: "TRD-771", details: "Trading execution fee", status: "Completed", date: "Dec 21, 2026" },
    { id: "TX-9007", category: "Withdrawal", asset: "ETH", amount: 0.45, fee: 0.002, reference: "WD-90455", details: "External wallet 0x3A9...4F10", status: "Pending", date: "Dec 22, 2026" },
    { id: "TX-9008", category: "Withdrawal", asset: "BTC", amount: 0.02, fee: 0.0001, reference: "WD-90321", details: "External wallet bc1q...9xL2 (address rejected)", status: "Failed", date: "Dec 09, 2026" },
  ],
  referrals: [
    { id: "REF-1", name: "Daniel K.", email: "daniel@example.com", joined: "Dec 01, 2026", commission: 120, status: "Active" },
    { id: "REF-2", name: "Sarah M.", email: "sarah@example.com", joined: "Dec 18, 2026", commission: 0, status: "Pending" },
  ],
};

function normalizeLedger(raw: Partial<LedgerState> | null): LedgerState {
  if (!raw) return initialLedger;
  return {
    walletBalance: typeof raw.walletBalance === "number" ? raw.walletBalance : initialLedger.walletBalance,
    deposits: Array.isArray(raw.deposits) ? raw.deposits : initialLedger.deposits,
    withdrawals: Array.isArray(raw.withdrawals) ? raw.withdrawals : initialLedger.withdrawals,
    subscriptions: Array.isArray(raw.subscriptions) ? raw.subscriptions : initialLedger.subscriptions,
    fundsLog: Array.isArray(raw.fundsLog) ? raw.fundsLog : initialLedger.fundsLog,
    transactions: Array.isArray(raw.transactions) ? raw.transactions : initialLedger.transactions,
    referrals: Array.isArray(raw.referrals) ? raw.referrals : initialLedger.referrals,
  };
}

let cachedRaw: string | null = null;
let cachedState: LedgerState = initialLedger;

function getSnapshot(): LedgerState {
  if (typeof window === "undefined") return initialLedger;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedState = raw ? normalizeLedger(JSON.parse(raw) as Partial<LedgerState>) : initialLedger;
    }
    return cachedState;
  } catch {
    return initialLedger;
  }
}

function getServerSnapshot(): LedgerState {
  return initialLedger;
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT_NAME, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT_NAME, cb);
  };
}

export function saveLedger(next: LedgerState): void {
  if (typeof window === "undefined") return;
  cachedRaw = JSON.stringify(next);
  cachedState = next;
  window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function resetLedger(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  cachedRaw = null;
  cachedState = initialLedger;
  window.dispatchEvent(new Event(EVENT_NAME));
}

export interface AddDepositInput {
  asset: string;
  amount: number;
  network: string;
  status: DepositStatus;
}

export interface AddWithdrawalInput {
  asset: string;
  amount: number;
  destination: string;
  status: WithdrawalStatus;
}

export interface AddSubscriptionInput {
  plan: string;
  asset: string;
  amount: number;
  apy: string;
}

export interface AddReferralInput {
  name: string;
  email: string;
  commission: number;
  status?: "Active" | "Pending";
}

export interface AddTradeInput {
  side: "buy" | "sell";
  symbol: string;
  amount: number;
  duration: string;
  leverage: number;
}

export function useLedger() {
  const ledger = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addDeposit = (item: AddDepositInput): DepositItem => {
    const dep: DepositItem = {
      ...item,
      id: `DEP-${Math.floor(1000 + Math.random() * 9000)}`,
      date: "Just now",
    };
    const isApproved = item.status === "Approved";
    const nextBalance = isApproved ? ledger.walletBalance + item.amount : ledger.walletBalance;
    const txStatus: TxStatus = isApproved ? "Completed" : item.status;

    const fund: FundsLogItem = {
      id: `FL-${Math.floor(500 + Math.random() * 400)}`,
      direction: "In",
      category: "Deposit",
      description: `${item.asset} ${item.network} deposit`,
      asset: item.asset,
      amount: item.amount,
      balanceAfter: nextBalance,
      status: txStatus,
      date: "Just now",
      reference: dep.id,
    };

    const tx: TransactionItem = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      category: "Deposit",
      asset: item.asset,
      amount: item.amount,
      fee: 0,
      reference: dep.id,
      details: `${item.network} network deposit`,
      status: txStatus,
      date: "Just now",
    };

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      deposits: [dep, ...ledger.deposits],
      fundsLog: [fund, ...ledger.fundsLog],
      transactions: [tx, ...ledger.transactions],
    });

    return dep;
  };

  const updateDepositStatus = (id: string, nextStatus: DepositStatus): void => {
    const target = ledger.deposits.find((d) => d.id === id);
    if (!target || target.status === nextStatus) return;

    let nextBalance = ledger.walletBalance;
    if (target.status !== "Approved" && nextStatus === "Approved") {
      nextBalance = ledger.walletBalance + target.amount;
    } else if (target.status === "Approved" && nextStatus !== "Approved") {
      nextBalance = Math.max(0, ledger.walletBalance - target.amount);
    }

    const updatedDeposits = ledger.deposits.map((d) =>
      d.id === id ? { ...d, status: nextStatus } : d
    );

    const mappedStatus: TxStatus =
      nextStatus === "Approved" ? "Completed" : nextStatus === "Failed" ? "Failed" : "Pending";

    const hasFundRow = ledger.fundsLog.some((f) => f.reference === id);
    const updatedFundsLog: FundsLogItem[] = hasFundRow
      ? ledger.fundsLog.map((f) =>
          f.reference === id
            ? {
                ...f,
                status: mappedStatus,
                balanceAfter:
                  target.status !== "Approved" && nextStatus === "Approved"
                    ? nextBalance
                    : f.balanceAfter,
              }
            : f
        )
      : [
          {
            id: `FL-${Math.floor(500 + Math.random() * 400)}`,
            direction: "In",
            category: "Deposit",
            description: `${target.asset} ${target.network} deposit`,
            asset: target.asset,
            amount: target.amount,
            balanceAfter: nextBalance,
            status: mappedStatus,
            date: target.date,
            reference: id,
          },
          ...ledger.fundsLog,
        ];

    const updatedTransactions = ledger.transactions.map((tx) =>
      tx.reference === id && tx.category === "Deposit" ? { ...tx, status: mappedStatus } : tx
    );

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      deposits: updatedDeposits,
      fundsLog: updatedFundsLog,
      transactions: updatedTransactions,
    });
  };

  const addWithdrawal = (item: AddWithdrawalInput): WithdrawalItem => {
    const wd: WithdrawalItem = {
      ...item,
      id: `WD-${Math.floor(10000 + Math.random() * 90000)}`,
      date: "Just now",
    };
    const isApproved = item.status === "Approved";
    const nextBalance = isApproved
      ? Math.max(0, ledger.walletBalance - item.amount)
      : ledger.walletBalance;
    const txStatus: TxStatus = isApproved ? "Completed" : item.status;
    const fee = 1;

    const fund: FundsLogItem = {
      id: `FL-${Math.floor(500 + Math.random() * 400)}`,
      direction: "Out",
      category: "Withdrawal",
      description: `${item.asset} withdrawal to ${item.destination}`,
      asset: item.asset,
      amount: item.amount,
      balanceAfter: nextBalance,
      status: txStatus,
      date: "Just now",
      reference: wd.id,
    };

    const tx: TransactionItem = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      category: "Withdrawal",
      asset: item.asset,
      amount: item.amount,
      fee,
      reference: wd.id,
      details: `Destination ${item.destination}`,
      status: txStatus,
      date: "Just now",
    };

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      withdrawals: [wd, ...ledger.withdrawals],
      fundsLog: [fund, ...ledger.fundsLog],
      transactions: [tx, ...ledger.transactions],
    });

    return wd;
  };

  const updateWithdrawalStatus = (id: string, nextStatus: WithdrawalStatus): void => {
    const target = ledger.withdrawals.find((w) => w.id === id);
    if (!target || target.status === nextStatus) return;

    let nextBalance = ledger.walletBalance;
    if (target.status === "Pending" && nextStatus === "Approved") {
      nextBalance = Math.max(0, ledger.walletBalance - target.amount);
    }

    const updatedWithdrawals = ledger.withdrawals.map((w) =>
      w.id === id ? { ...w, status: nextStatus } : w
    );

    const mappedStatus: TxStatus =
      nextStatus === "Approved" ? "Completed" : nextStatus === "Failed" ? "Failed" : "Pending";

    const hasFundRow = ledger.fundsLog.some((f) => f.reference === id);
    const updatedFundsLog: FundsLogItem[] = hasFundRow
      ? ledger.fundsLog.map((f) =>
          f.reference === id
            ? {
                ...f,
                status: mappedStatus,
                balanceAfter:
                  target.status === "Pending" && nextStatus === "Approved"
                    ? nextBalance
                    : f.balanceAfter,
              }
            : f
        )
      : [
          {
            id: `FL-${Math.floor(500 + Math.random() * 400)}`,
            direction: "Out",
            category: "Withdrawal",
            description: `${target.asset} withdrawal to ${target.destination}`,
            asset: target.asset,
            amount: target.amount,
            balanceAfter: nextBalance,
            status: mappedStatus,
            date: target.date,
            reference: id,
          },
          ...ledger.fundsLog,
        ];

    const updatedTransactions = ledger.transactions.map((tx) =>
      tx.reference === id && tx.category === "Withdrawal" ? { ...tx, status: mappedStatus } : tx
    );

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      withdrawals: updatedWithdrawals,
      fundsLog: updatedFundsLog,
      transactions: updatedTransactions,
    });
  };

  const addSubscription = (item: AddSubscriptionInput): SubscriptionItem => {
    const sub: SubscriptionItem = {
      ...item,
      id: `SUB-${Math.floor(100 + Math.random() * 900)}`,
      earned: 0,
      status: "Active",
      date: "Just now",
    };
    const nextBalance = Math.max(0, ledger.walletBalance - item.amount);
    const fee = Number((item.amount * 0.005).toFixed(2));

    const fund: FundsLogItem = {
      id: `FL-${Math.floor(500 + Math.random() * 400)}`,
      direction: "Out",
      category: "Subscription",
      description: `${item.plan} allocation`,
      asset: "USD",
      amount: item.amount,
      balanceAfter: nextBalance,
      status: "Completed",
      date: "Just now",
      reference: sub.id,
    };

    const tx: TransactionItem = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      category: "Subscription",
      asset: item.asset,
      amount: item.amount,
      fee,
      reference: sub.id,
      details: `${item.plan} (${item.apy})`,
      status: "Completed",
      date: "Just now",
    };

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      subscriptions: [sub, ...ledger.subscriptions],
      fundsLog: [fund, ...ledger.fundsLog],
      transactions: [tx, ...ledger.transactions],
    });

    return sub;
  };

  const addSubscriptionEarning = (subscriptionId: string, amount: number): void => {
    if (amount <= 0) return;
    const target = ledger.subscriptions.find((s) => s.id === subscriptionId);
    if (!target) return;

    const nextBalance = ledger.walletBalance + amount;
    const updatedSubs = ledger.subscriptions.map((s) =>
      s.id === subscriptionId ? { ...s, earned: Number((s.earned + amount).toFixed(2)) } : s
    );

    const fund: FundsLogItem = {
      id: `FL-${Math.floor(500 + Math.random() * 400)}`,
      direction: "In",
      category: "Earning",
      description: `${target.plan} yield payout`,
      asset: "USD",
      amount,
      balanceAfter: nextBalance,
      status: "Completed",
      date: "Just now",
      reference: target.id,
    };

    const tx: TransactionItem = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      category: "Earning",
      asset: "USD",
      amount,
      fee: 0,
      reference: target.id,
      details: `Yield payout from ${target.plan}`,
      status: "Completed",
      date: "Just now",
    };

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      subscriptions: updatedSubs,
      fundsLog: [fund, ...ledger.fundsLog],
      transactions: [tx, ...ledger.transactions],
    });
  };

  const addReferral = (item: AddReferralInput): ReferralItem => {
    const ref: ReferralItem = {
      id: `REF-${Math.floor(10 + Math.random() * 90)}`,
      name: item.name,
      email: item.email,
      joined: "Just now",
      commission: item.commission,
      status: item.status ?? (item.commission > 0 ? "Active" : "Pending"),
    };

    const hasCommission = item.commission > 0;
    const nextBalance = hasCommission ? ledger.walletBalance + item.commission : ledger.walletBalance;

    const nextTransactions = [...ledger.transactions];
    if (hasCommission) {
      nextTransactions.unshift({
        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        category: "Referral",
        asset: "USD",
        amount: item.commission,
        fee: 0,
        reference: ref.id,
        details: `Commission from ${item.name}`,
        status: "Completed",
        date: "Just now",
      });
    }

    const nextFundsLog: FundsLogItem[] = hasCommission
      ? [
          {
            id: `FL-${Math.floor(500 + Math.random() * 400)}`,
            direction: "In",
            category: "Referral",
            description: `Referral commission from ${item.name}`,
            asset: "USD",
            amount: item.commission,
            balanceAfter: nextBalance,
            status: "Completed",
            date: "Just now",
            reference: ref.id,
          },
          ...ledger.fundsLog,
        ]
      : ledger.fundsLog;

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      referrals: [ref, ...ledger.referrals],
      transactions: nextTransactions,
      fundsLog: nextFundsLog,
    });

    return ref;
  };

  const addTrade = (input: AddTradeInput): TransactionItem => {
    const refId = `TRD-${Math.floor(100 + Math.random() * 900)}`;
    const fee = Number((input.amount * 0.005).toFixed(2));

    const tx: TransactionItem = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      category: "Trade",
      asset: input.symbol,
      amount: input.amount,
      fee,
      reference: refId,
      details: `Quick Trade ${input.side.toUpperCase()} ${input.leverage}x (${input.duration})`,
      status: "Completed",
      date: "Just now",
    };

    const feeTx: TransactionItem | null =
      fee > 0
        ? {
            id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
            category: "Fee",
            asset: "USD",
            amount: fee,
            fee: 0,
            reference: refId,
            details: `Trading execution fee for ${refId}`,
            status: "Completed",
            date: "Just now",
          }
        : null;

    const nextBalance = Math.max(0, ledger.walletBalance - fee);
    const nextTransactions = feeTx ? [tx, feeTx, ...ledger.transactions] : [tx, ...ledger.transactions];

    const nextFundsLog: FundsLogItem[] =
      fee > 0
        ? [
            {
              id: `FL-${Math.floor(500 + Math.random() * 400)}`,
              direction: "Out",
              category: "Trade",
              description: `Trading fee for ${input.symbol} (${refId})`,
              asset: "USD",
              amount: fee,
              balanceAfter: nextBalance,
              status: "Completed",
              date: "Just now",
              reference: refId,
            },
            ...ledger.fundsLog,
          ]
        : ledger.fundsLog;

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      transactions: nextTransactions,
      fundsLog: nextFundsLog,
    });

    return tx;
  };

  const addFundsAdjustment = (
    direction: "In" | "Out",
    amount: number,
    description: string
  ): void => {
    if (amount <= 0) return;
    const nextBalance =
      direction === "In"
        ? ledger.walletBalance + amount
        : Math.max(0, ledger.walletBalance - amount);

    const fund: FundsLogItem = {
      id: `FL-${Math.floor(500 + Math.random() * 400)}`,
      direction,
      category: "Adjustment",
      description,
      asset: "USD",
      amount,
      balanceAfter: nextBalance,
      status: "Completed",
      date: "Just now",
    };

    const tx: TransactionItem = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      category: "Adjustment",
      asset: "USD",
      amount,
      fee: 0,
      reference: fund.id,
      details: description,
      status: "Completed",
      date: "Just now",
    };

    saveLedger({
      ...ledger,
      walletBalance: nextBalance,
      fundsLog: [fund, ...ledger.fundsLog],
      transactions: [tx, ...ledger.transactions],
    });
  };

  return {
    ledger,
    addDeposit,
    updateDepositStatus,
    addWithdrawal,
    updateWithdrawalStatus,
    addSubscription,
    addSubscriptionEarning,
    addReferral,
    addTrade,
    addFundsAdjustment,
  };
}