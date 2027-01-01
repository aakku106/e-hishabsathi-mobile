import dayjs, { type Dayjs } from "dayjs";

import { PRODUCT_STOCK_VALUE_EXPRESSION } from "@/database/products";
import { getDatabase } from "@/database/sqlite";
import { getActiveOwnerId } from "@/database/ownership";
import { profit as calculateProfit } from "@/shared/utils/calculations";
import {
  bsMonthDateRange,
  bsMonthStartSqliteTimestamp,
  lastMonths,
  lastWeekdayLabels,
  toBsMonthKey,
  toSqliteTimestamp,
} from "@/shared/utils/date";
import { formatCurrency } from "@/shared/utils/formatter";

import type {
  DashboardBar,
  DashboardStat,
  DashboardTrendPoint,
} from "../types";

export type DashboardPeriod = "today" | "week" | "month" | "year";

/**
 * COGS for one sale line. Shared by the dashboard cards and the AI assistant
 * so both quote the same "Total Profit" definition (`sales − COGS`), not
 * sales minus purchases.
 */
export const SALES_COST_EXPRESSION = "COALESCE(cost_price, 0) * quantity";

type DashboardQueryRow = {
  rowType: "stats" | "income" | "trend";
  totalSales: number | null;
  totalCost: number | null;
  unknownCostCount: number | null;
  totalUdharo: number | null;
  stockValue: number | null;
  lowStockCount: number | null;
  weekday: number | null;
  amount: number | null;
  month: string | null;
};

/**
 * Local calendar boundaries for the non-BS-month periods. `toSqliteTimestamp`
 * converts them to UTC so they compare directly with `sold_at`, which SQLite
 * stores in UTC. The `month` period is a Nepali (BS) month and uses `bs_date`
 * instead.
 */
function periodStart(
  period: Exclude<DashboardPeriod, "month">,
  now: Dayjs,
): Dayjs {
  if (period === "today") return now.startOf("day");
  if (period === "week") return now.subtract(6, "day").startOf("day");
  return now.startOf("year");
}

export type ProfitSummary = {
  totalSales: number;
  totalCost: number;
  profit: number;
  /** Sale lines whose batch/cost is unknown (treated as zero cost). */
  unknownCostCount: number;
};

/**
 * All-time profit using the dashboard's formula (`sales − cost_price ×
 * quantity`). The AI assistant reads this so "profit" means the same thing in
 * both places; subtracting purchases is a different figure. Sales without a
 * recorded cost are counted with zero cost and reported in `unknownCostCount`.
 */
export async function fetchProfitSummary(): Promise<ProfitSummary> {
  const db = getDatabase();
  if (!db) {
    return { totalSales: 0, totalCost: 0, profit: 0, unknownCostCount: 0 };
  }

  const row = await db.getFirstAsync<{
    totalSales: number | null;
    totalCost: number | null;
    unknownCostCount: number | null;
  }>(
    `SELECT COALESCE(SUM(amount), 0) AS totalSales,
            COALESCE(SUM(${SALES_COST_EXPRESSION}), 0) AS totalCost,
            COALESCE(SUM(CASE WHEN cost_price IS NULL THEN 1 ELSE 0 END), 0) AS unknownCostCount
     FROM sales_entries
     WHERE owner_id = ?`,
    getActiveOwnerId(),
  );
  const totalSales = row?.totalSales ?? 0;
  const totalCost = row?.totalCost ?? 0;

  return {
    totalSales,
    totalCost,
    profit: calculateProfit(totalSales, totalCost),
    unknownCostCount: row?.unknownCostCount ?? 0,
  };
}

export async function fetchDashboardData(
  period: DashboardPeriod = "today",
): Promise<{
  stats: DashboardStat[];
  bars: DashboardBar[];
  trend: DashboardTrendPoint[];
  unknownCostCount: number;
}> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const now = dayjs();
  const currentBsMonth = toBsMonthKey(now.toDate());
  const currentBsRange = bsMonthDateRange(currentBsMonth);
  const trendMonths = lastMonths(7, now.toDate());
  const trendStart = `${trendMonths[0].month}-01`;

  // The "This Month" period follows the Nepali (BS) calendar, using the
  // stored `bs_date` column. Other periods are local AD calendar boundaries
  // converted to UTC to compare with `sold_at`/`created_at`. Reuse one
  // captured boundary so midnight cannot split the sales and udharo filters.
  let salesWhere: string;
  let salesParams: string[];
  let udharoStart: string;
  if (period === "month") {
    salesWhere = "bs_date >= ? AND bs_date < ?";
    salesParams = [currentBsRange.start, currentBsRange.endExclusive];
    udharoStart = bsMonthStartSqliteTimestamp(currentBsMonth);
  } else {
    const start = toSqliteTimestamp(periodStart(period, now));
    salesWhere = "sold_at >= ?";
    salesParams = [start];
    udharoStart = start;
  }

  // `sold_at` is stored in UTC, so the weekday bucket is converted to local
  // time. The month trend uses `bs_date`, which is already the local BS date.
  const ownerId = getActiveOwnerId();
  const rows = await db.getAllAsync<DashboardQueryRow>(
    `SELECT
       'stats' AS rowType,
       (SELECT COALESCE(SUM(amount), 0) FROM sales_entries WHERE owner_id = ? AND ${salesWhere}) AS totalSales,
       (SELECT COALESCE(SUM(${SALES_COST_EXPRESSION}), 0) FROM sales_entries WHERE owner_id = ? AND ${salesWhere}) AS totalCost,
       (SELECT COUNT(*) FROM sales_entries WHERE owner_id = ? AND ${salesWhere} AND cost_price IS NULL) AS unknownCostCount,
       (SELECT COALESCE(SUM(amount), 0) FROM udharo_entries WHERE owner_id = ? AND created_at >= ?) AS totalUdharo,
       (SELECT COALESCE(SUM(${PRODUCT_STOCK_VALUE_EXPRESSION}), 0) FROM products WHERE owner_id = ?) AS stockValue,
       (SELECT COUNT(*) FROM products WHERE owner_id = ? AND stock_quantity < 10) AS lowStockCount,
       NULL AS weekday,
       NULL AS amount,
       NULL AS month
     UNION ALL
     SELECT
       'income',
       NULL, NULL, NULL, NULL, NULL, NULL,
       CAST(strftime('%w', sold_at, 'localtime') AS INTEGER) AS weekday,
       COALESCE(SUM(amount), 0),
       NULL
     FROM sales_entries
     WHERE owner_id = ? AND ${salesWhere}
     GROUP BY weekday
     UNION ALL
     SELECT
       'trend',
       NULL, NULL, NULL, NULL, NULL, NULL,
       NULL,
       COALESCE(SUM(amount), 0),
       substr(bs_date, 1, 7) AS month
     FROM sales_entries
     WHERE owner_id = ? AND bs_date >= ? AND bs_date < ?
     GROUP BY month`,
    ownerId,
    ...salesParams, // totalSales
    ownerId,
    ...salesParams, // totalCost
    ownerId,
    ...salesParams, // unknownCostCount
    ownerId,
    udharoStart,
    ownerId,
    ownerId,
    ownerId,
    ...salesParams, // income bars
    ownerId,
    trendStart,
    currentBsRange.endExclusive,
  );

  const statsRow = rows.find((row) => row.rowType === "stats");
  if (!statsRow)
    throw new Error("Dashboard statistics query returned no result");

  const incomeBars = rows.flatMap((row) => {
    if (
      row.rowType !== "income" ||
      row.weekday === null ||
      row.amount === null
    ) {
      return [];
    }
    return [{ weekday: row.weekday, amount: row.amount }];
  });
  const monthTrend = rows.flatMap((row) => {
    if (row.rowType !== "trend" || row.month === null || row.amount === null) {
      return [];
    }
    return [{ month: row.month, amount: row.amount }];
  });

  const stats: DashboardStat[] = [
    {
      label: "Total Sales",
      value: formatCurrency(statsRow.totalSales ?? 0),
    },
    {
      label: "Total Profit",
      value: formatCurrency(
        (statsRow.totalSales ?? 0) - (statsRow.totalCost ?? 0),
      ),
    },
    {
      label: "Total Udharo",
      value: formatCurrency(statsRow.totalUdharo ?? 0),
    },
    {
      label: "Stock Value",
      value: formatCurrency(statsRow.stockValue ?? 0),
      change:
        (statsRow.lowStockCount ?? 0) > 0 ?
          `${statsRow.lowStockCount} low`
        : "",
      changeType: "down",
    },
  ];

  const weekdayAmounts = new Map(
    incomeBars.map((bar) => [bar.weekday, bar.amount]),
  );
  const maxBarAmount = Math.max(1, ...incomeBars.map((bar) => bar.amount));
  const bars: DashboardBar[] = lastWeekdayLabels().map(
    ({ label, weekday }) => {
      const amount = weekdayAmounts.get(weekday) ?? 0;
      return {
        label,
        value: Math.round((amount / maxBarAmount) * 22),
        amount,
      };
    },
  );

  const trendMap = new Map(
    monthTrend.map((point) => [point.month, point.amount]),
  );
  const maxTrendAmount = Math.max(
    1,
    ...monthTrend.map((point) => point.amount),
  );
  const trend: DashboardTrendPoint[] = trendMonths.map(({ label, month }) => {
    const amount = trendMap.get(month) ?? 0;
    return {
      label,
      value: Math.round((amount / maxTrendAmount) * 68),
      amount,
    };
  });

  return {
    stats,
    bars,
    trend,
    unknownCostCount: statsRow.unknownCostCount ?? 0,
  };
}
