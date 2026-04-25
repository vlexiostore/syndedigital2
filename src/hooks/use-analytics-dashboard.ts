import { supabase } from '@/integrations/supabase/client';
import type { TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

export interface DateRangeFilter {
  start: Date;
  end: Date;
}

export interface LifetimeStats {
  totalPageViews: number;
  uniqueVisitors: number;
  totalEarnings: number;
}

export interface DailyPoint {
  date: string;
  visitors: number;
  uniqueVisitors: number;
  earnings: number;
}

export interface TopItem {
  name: string;
  count: number;
}

export interface AnalyticsDashboardData {
  lifetime: LifetimeStats;
  visitorsLast7Days: number;
  uniqueVisitorsLast7Days: number;
  visitorsLast30Days: number;
  uniqueVisitorsLast30Days: number;
  dailySeries: DailyPoint[];
  topPages: TopItem[];
  topProducts: TopItem[];
  earningsBySource: { source: string; amount: number }[];
  recentEarnings: {
    id: string;
    sale_date: string;
    amount: number;
    currency: string;
    source: string;
    product_type: string | null;
    notes: string | null;
  }[];
  earningsEnabled: boolean;
  warnings: string[];
}

const toDayKey = (value: string) => value.slice(0, 10);

const enumerateDates = (start: Date, end: Date): string[] => {
  const days: string[] = [];
  const cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);
  const endDate = new Date(end);
  endDate.setHours(0, 0, 0, 0);

  while (cursor <= endDate) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
};

export const getDateRangeFromDays = (days: number): DateRangeFilter => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - Math.max(0, days - 1));
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

export const fetchAnalyticsDashboardData = async (range: DateRangeFilter): Promise<AnalyticsDashboardData> => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    lifetimeViewsCountRes,
    lifetimeVisitorsRes,
    viewsLast7DaysRes,
    viewsLast30DaysRes,
    uniqueVisitorsLast7DaysRes,
    uniqueVisitorsLast30DaysRes,
    lifetimeEarningsRes,
    rangedViewsRes,
    rangedEarningsRes,
    recentEarningsRes,
  ] = await Promise.all([
      supabase.from('page_views').select('id', { count: 'exact', head: true }),
      supabase.from('page_views').select('visitor_id'),
      supabase.from('page_views').select('id', { count: 'exact', head: true }).gte('created_at', sevenDaysAgo.toISOString()),
      supabase.from('page_views').select('id', { count: 'exact', head: true }).gte('created_at', thirtyDaysAgo.toISOString()),
      supabase.from('page_views').select('visitor_id').gte('created_at', sevenDaysAgo.toISOString()),
      supabase.from('page_views').select('visitor_id').gte('created_at', thirtyDaysAgo.toISOString()),
      supabase.from('earnings_entries').select('amount'),
      supabase
        .from('page_views')
        .select('created_at, visitor_id, page_path, product_id, products(name)')
        .gte('created_at', range.start.toISOString())
        .lte('created_at', range.end.toISOString()),
      supabase
        .from('earnings_entries')
        .select('sale_date, amount, source')
        .gte('sale_date', range.start.toISOString())
        .lte('sale_date', range.end.toISOString()),
      supabase
        .from('earnings_entries')
        .select('id, sale_date, amount, currency, source, product_type, notes')
        .order('sale_date', { ascending: false })
        .limit(50),
    ]);

  if (lifetimeViewsCountRes.error) throw lifetimeViewsCountRes.error;
  if (lifetimeVisitorsRes.error) throw lifetimeVisitorsRes.error;
  if (viewsLast7DaysRes.error) throw viewsLast7DaysRes.error;
  if (viewsLast30DaysRes.error) throw viewsLast30DaysRes.error;
  if (uniqueVisitorsLast7DaysRes.error) throw uniqueVisitorsLast7DaysRes.error;
  if (uniqueVisitorsLast30DaysRes.error) throw uniqueVisitorsLast30DaysRes.error;
  if (rangedViewsRes.error) throw rangedViewsRes.error;

  const warnings: string[] = [];
  const earningsErrors = [lifetimeEarningsRes.error, rangedEarningsRes.error, recentEarningsRes.error].filter(Boolean);
  const earningsTableMissing = earningsErrors.some((error) => error?.code === '42P01');
  const earningsPermissionIssue = earningsErrors.some(
    (error) => error?.code === '42501' || (error?.message ?? '').toLowerCase().includes('permission denied')
  );
  const earningsEnabled = earningsErrors.length === 0;

  if (earningsTableMissing) {
    warnings.push('Earnings table not found. Apply the latest Supabase migration to enable earnings data.');
  } else if (earningsPermissionIssue) {
    warnings.push('Earnings data access denied by RLS. Ensure your user has admin role.');
  } else if (earningsErrors.length > 0) {
    warnings.push('Some earnings queries failed. Visitor analytics are still available.');
  }

  const lifetimeVisitors = new Set((lifetimeVisitorsRes.data ?? []).map((row) => row.visitor_id)).size;
  const visitorsLast7Days = viewsLast7DaysRes.count ?? 0;
  const visitorsLast30Days = viewsLast30DaysRes.count ?? 0;
  const uniqueVisitorsLast7Days = new Set((uniqueVisitorsLast7DaysRes.data ?? []).map((row) => row.visitor_id)).size;
  const uniqueVisitorsLast30Days = new Set((uniqueVisitorsLast30DaysRes.data ?? []).map((row) => row.visitor_id)).size;
  const lifetimeEarnings = ((lifetimeEarningsRes.data ?? []) as { amount: number }[]).reduce(
    (sum, row) => sum + Number(row.amount || 0),
    0
  );

  const dayMap: Record<string, DailyPoint> = {};
  for (const day of enumerateDates(range.start, range.end)) {
    dayMap[day] = {
      date: day,
      visitors: 0,
      uniqueVisitors: 0,
      earnings: 0,
    };
  }

  const uniqueVisitorsByDay: Record<string, Set<string>> = {};
  const pageCounts: Record<string, number> = {};
  const productCounts: Record<string, number> = {};

  for (const view of rangedViewsRes.data ?? []) {
    const day = toDayKey(view.created_at);
    if (!dayMap[day]) continue;
    dayMap[day].visitors += 1;
    uniqueVisitorsByDay[day] = uniqueVisitorsByDay[day] ?? new Set<string>();
    uniqueVisitorsByDay[day].add(view.visitor_id);
    pageCounts[view.page_path] = (pageCounts[view.page_path] ?? 0) + 1;

    const productName = (view.products as { name?: string } | null)?.name;
    if (productName) {
      productCounts[productName] = (productCounts[productName] ?? 0) + 1;
    }
  }

  for (const [day, visitorSet] of Object.entries(uniqueVisitorsByDay)) {
    dayMap[day].uniqueVisitors = visitorSet.size;
  }

  const earningsBySourceMap: Record<string, number> = {};
  for (const earning of ((rangedEarningsRes.data ?? []) as { sale_date: string; amount: number; source: string }[])) {
    const day = toDayKey(earning.sale_date);
    if (dayMap[day]) {
      dayMap[day].earnings += Number(earning.amount || 0);
    }
    earningsBySourceMap[earning.source] = (earningsBySourceMap[earning.source] ?? 0) + Number(earning.amount || 0);
  }

  const toTopItems = (counts: Record<string, number>): TopItem[] =>
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

  return {
    lifetime: {
      totalPageViews: lifetimeViewsCountRes.count ?? 0,
      uniqueVisitors: lifetimeVisitors,
      totalEarnings: lifetimeEarnings,
    },
    visitorsLast7Days,
    uniqueVisitorsLast7Days,
    visitorsLast30Days,
    uniqueVisitorsLast30Days,
    dailySeries: Object.values(dayMap),
    topPages: toTopItems(pageCounts),
    topProducts: toTopItems(productCounts),
    earningsBySource: Object.entries(earningsBySourceMap).map(([source, amount]) => ({ source, amount })),
    recentEarnings: (recentEarningsRes.data ?? []) as AnalyticsDashboardData['recentEarnings'],
    earningsEnabled,
    warnings,
  };
};

export const createEarningsEntry = async (payload: TablesInsert<'earnings_entries'>) => {
  const { data, error } = await supabase.from('earnings_entries').insert(payload).select('*').single();
  if (error) throw error;
  return data;
};

export const updateEarningsEntry = async (id: string, payload: TablesUpdate<'earnings_entries'>) => {
  const { data, error } = await supabase.from('earnings_entries').update(payload).eq('id', id).select('*').single();
  if (error) throw error;
  return data;
};

export const deleteEarningsEntry = async (id: string) => {
  const { error } = await supabase.from('earnings_entries').delete().eq('id', id);
  if (error) throw error;
};
