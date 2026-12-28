/**
 * Data contoh untuk dashboard. Semua angka dihitung dari deret harian yang sama, jadi kartu, grafik, dan sumber
 * kunjungan selalu cocok. Untuk data asli, ganti isi `getDashboardSummary` dengan respons API berbentuk sama.
 */
export const DASHBOARD_RANGES = [7, 30, 90] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export const METRIC_KEYS = ["visitors", "page_views", "new_users", "comments"] as const;
export type MetricKey = (typeof METRIC_KEYS)[number];

export const SOURCE_KEYS = ["search", "direct", "social", "referral"] as const;
export type SourceKey = (typeof SOURCE_KEYS)[number];

export interface DashboardMetric {
  total: number;
  /** Persen dibanding periode sebelumnya yang sama panjang. */
  change: number;
  daily: number[];
  /** Rata-rata 7 hari terakhir di setiap hari, supaya arahnya terbaca tanpa naik turun akhir pekan. */
  trend: number[];
}

export interface DashboardSummary {
  dates: Date[];
  metrics: Record<MetricKey, DashboardMetric>;
  /** Pengunjung per hari di periode sebelumnya, sejajar dengan `dates`. */
  previousVisitors: number[];
  sources: { key: SourceKey; visitors: number }[];
}

/** Hari yang tersedia: periode terpanjang beserta periode pembandingnya. */
const HISTORY_DAYS = 180;

/** Naik turun yang tampak acak, tetapi selalu sama untuk hari yang sama. */
const noise = (day: number, seed: number) => Math.sin(day * 1.7 + seed) * 0.05 + Math.sin(day * 0.43 + seed * 2) * 0.06;

/** Lebih sepi di akhir pekan. */
const weekly = (day: number) => (day % 7 >= 5 ? 0.78 : 1);

const buildHistory = (start: number, growthPerDay: number, seed: number) =>
  Array.from({ length: HISTORY_DAYS }, (_, day) =>
    Math.round((start + growthPerDay * day) * weekly(day) * (1 + noise(day, seed)))
  );

const HISTORY: Record<MetricKey, number[]> = {
  visitors: buildHistory(900, 5.2, 1),
  page_views: buildHistory(2400, 13, 2),
  new_users: buildHistory(18, 0.16, 3),
  comments: buildHistory(64, -0.12, 4),
};

const SOURCE_SHARE: Record<SourceKey, number> = { search: 0.44, direct: 0.27, social: 0.18, referral: 0.11 };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export const getDashboardSummary = (range: DashboardRange, today = new Date()): DashboardSummary => {
  const getMetric = (key: MetricKey): DashboardMetric => {
    const daily = HISTORY[key].slice(-range);
    const total = sum(daily);
    const previousTotal = sum(HISTORY[key].slice(-range * 2, -range));
    const trend = daily.map((_, index) => {
      const end = HISTORY_DAYS - range + index + 1;
      return sum(HISTORY[key].slice(end - 7, end)) / 7;
    });
    return { total, change: Math.round((total / previousTotal - 1) * 100), daily, trend };
  };

  const metrics = {
    visitors: getMetric("visitors"),
    page_views: getMetric("page_views"),
    new_users: getMetric("new_users"),
    comments: getMetric("comments"),
  };

  const sources = SOURCE_KEYS.map((key) => ({
    key,
    visitors: Math.round(metrics.visitors.total * SOURCE_SHARE[key]),
  }));
  // Selisih pembulatan masuk ke sumber terbesar supaya jumlahnya sama dengan total pengunjung
  sources[0]!.visitors += metrics.visitors.total - sum(sources.map(({ visitors }) => visitors));

  return {
    dates: Array.from(
      { length: range },
      (_, index) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - (range - 1 - index))
    ),
    metrics,
    previousVisitors: HISTORY.visitors.slice(-range * 2, -range),
    sources,
  };
};

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);

export const RECENT_ACTIVITIES = [
  { id: 1, user: "Fathan Rohman", action: "edited", target: "Home Page", date: hoursAgo(2) },
  { id: 2, user: "Shinta Wulandari", action: "created", target: "Blog Post", date: hoursAgo(4) },
  { id: 3, user: "Daniel Wijaya", action: "published", target: "About Us", date: hoursAgo(6) },
] as const;
