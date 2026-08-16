export const POINTS_PER_100_RUPEES = 1;

const safeAmount = (value) => {
  const n = Number(value || 0);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

const pointsFromAmount = (amount) => Math.floor(safeAmount(amount) / 100) * POINTS_PER_100_RUPEES;

export const calculateLoyalty = (orders = []) => {
  const earningStatuses = new Set(["processing", "shipped", "delivered", "unpaid"]);
  const deductionStatuses = new Set(["return", "refunded"]);

  let earned = 0;
  let deducted = 0;
  let spendForLevel = 0;

  for (const order of orders) {
    const amount = safeAmount(order?.total);
    const status = String(order?.status || "").toLowerCase();

    if (earningStatuses.has(status)) {
      earned += pointsFromAmount(amount);
      spendForLevel += amount;
    }

    if (deductionStatuses.has(status)) {
      deducted += pointsFromAmount(amount);
      spendForLevel -= amount;
    }
  }

  const netSpend = Math.max(0, spendForLevel);
  const points = Math.max(0, earned - deducted);
  const level = Math.min(10, Math.floor(netSpend / 5000));

  return {
    earned,
    deducted,
    points,
    totalSpend: netSpend,
    level,
  };
};

