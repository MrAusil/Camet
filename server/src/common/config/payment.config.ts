interface CommissionTier {
  minVolume: number;
  maxVolume: number;
  rate: number;
}

export const paymentConfig = {
  provider: (process.env.PAYMENT_PROVIDER ?? 'simulated') as string,
  webhookSecret: (process.env.WEBHOOK_SECRET ?? 'whsec_dev_secret_key_32chars_min') as string,
  currency: (process.env.CURRENCY_DEFAULT ?? 'INR') as string,

  commission: {
    defaultRate: 0.10, // 10%
    tiers: [
      { minVolume: 0, maxVolume: 10000, rate: 0.10 },
      { minVolume: 10001, maxVolume: 50000, rate: 0.08 },
      { minVolume: 50001, maxVolume: 200000, rate: 0.06 },
      { minVolume: 200001, maxVolume: Infinity, rate: 0.05 },
    ] as CommissionTier[],
    categoryOverrides: {} as Record<string, number>,
    subscriptionDiscounts: {
      free: 0,
      pro: 0.01,    // 1% off
      elite: 0.02,  // 2% off
      enterprise: 0.03, // 3% off
    } as Record<string, number>,
  },

  escrow: {
    expiryDays: 30,
    autoReleaseDelayHours: 72,
  },

  payout: {
    minimumAmount: 500, // INR
    requiresApproval: true,
    processingDays: 3,
  },

  subscription: {
    trialDays: 7,
    plans: {
      free: {
        monthly: 0,
        quarterly: 0,
        yearly: 0,
      },
      pro: {
        monthly: 499,
        quarterly: 1299,
        yearly: 4999,
      },
      elite: {
        monthly: 999,
        quarterly: 2499,
        yearly: 9999,
      },
      enterprise: {
        monthly: 2999,
        quarterly: 7999,
        yearly: 29999,
      },
    } as Record<string, Record<string, number>>,
  },

  boost: {
    minBudget: 100,
    maxBudget: 50000,
    minDurationHours: 1,
    maxDurationHours: 720, // 30 days
    costPerHour: 10,
  },

  referral: {
    defaultRewardAmount: 100,
    defaultRewardType: 'wallet_credit',
    codeLength: 8,
    expiryDays: 90,
  },

  fraud: {
    maxWithdrawalsPerDay: 3,
    maxRefundsPerWeek: 5,
    suspiciousAmountThreshold: 50000,
    riskScoreThreshold: 75,
  },
};
