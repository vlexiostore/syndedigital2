import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, FileText, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import {
  createEarningsEntry,
  deleteEarningsEntry,
  fetchAnalyticsDashboardData,
  getDateRangeFromDays,
  type AnalyticsDashboardData,
  type DateRangeFilter,
  updateEarningsEntry,
} from '@/hooks/use-analytics-dashboard';
import { exportAnalyticsCsv, exportAnalyticsPdf } from '@/lib/analytics-export';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

const CHART_COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--secondary-foreground))'];

type RangePreset = '7' | '30' | '90' | '365' | 'lifetime';

interface EarningsFormState {
  saleDate: string;
  amount: string;
  currency: string;
  source: 'manual' | 'whatsapp';
  productType: 'tool' | 'pack' | 'course' | 'other' | '';
  notes: string;
}

const initialFormState: EarningsFormState = {
  saleDate: new Date().toISOString().slice(0, 16),
  amount: '',
  currency: 'PKR',
  source: 'manual',
  productType: '',
  notes: '',
};

const formatAmount = (value: number) => value.toLocaleString(undefined, { maximumFractionDigits: 2 });

const AnalyticsManager = () => {
  const [preset, setPreset] = useState<RangePreset>('30');
  const [range, setRange] = useState<DateRangeFilter>(getDateRangeFromDays(30));
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AnalyticsDashboardData | null>(null);
  const [form, setForm] = useState<EarningsFormState>(initialFormState);
  const [editingId, setEditingId] = useState<string | null>(null);

  const rangeLabel = useMemo(
    () => `${range.start.toLocaleDateString()} - ${range.end.toLocaleDateString()}`,
    [range.end, range.start]
  );

  const selectedRangeVisitors = useMemo(
    () => (data?.dailySeries ?? []).reduce((sum, point) => sum + point.visitors, 0),
    [data?.dailySeries]
  );

  const selectedRangeUniqueVisitors = useMemo(
    () => (data?.dailySeries ?? []).reduce((sum, point) => sum + point.uniqueVisitors, 0),
    [data?.dailySeries]
  );

  const loadData = async (nextRange = range) => {
    try {
      setLoading(true);
      const response = await fetchAnalyticsDashboardData(nextRange);
      setData(response);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData(range);
  }, [range]);

  const handlePresetChange = (value: string) => {
    const nextPreset = value as RangePreset;
    setPreset(nextPreset);
    const days = nextPreset === 'lifetime' ? 3650 : Number(nextPreset);
    setRange(getDateRangeFromDays(days));
  };

  const resetForm = () => {
    setForm(initialFormState);
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!data?.earningsEnabled) {
      toast.error('Earnings is not enabled yet. Apply migration/admin permissions first.');
      return;
    }

    const amount = Number(form.amount);
    if (!amount || amount < 0) {
      toast.error('Enter a valid amount');
      return;
    }

    try {
      const userRes = await supabase.auth.getUser();
      const payload = {
        sale_date: new Date(form.saleDate).toISOString(),
        amount,
        currency: form.currency.trim().toUpperCase(),
        source: form.source,
        product_type: form.productType || null,
        notes: form.notes.trim() || null,
        created_by: userRes.data.user?.id ?? null,
      };

      if (editingId) {
        await updateEarningsEntry(editingId, payload);
        toast.success('Earning entry updated');
      } else {
        await createEarningsEntry(payload);
        toast.success('Earning entry added');
      }

      resetForm();
      await loadData();
    } catch (error) {
      console.error(error);
      toast.error('Failed to save earnings entry');
    }
  };

  const handleEdit = (entry: AnalyticsDashboardData['recentEarnings'][number]) => {
    setEditingId(entry.id);
    setForm({
      saleDate: entry.sale_date.slice(0, 16),
      amount: String(entry.amount),
      currency: entry.currency,
      source: entry.source as 'manual' | 'whatsapp',
      productType: (entry.product_type as EarningsFormState['productType']) ?? '',
      notes: entry.notes ?? '',
    });
  };

  const handleDelete = async (id: string) => {
    if (!data?.earningsEnabled) {
      toast.error('Earnings is not enabled yet.');
      return;
    }

    if (!window.confirm('Delete this earnings entry?')) return;
    try {
      await deleteEarningsEntry(id);
      toast.success('Earning entry deleted');
      await loadData();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete entry');
    }
  };

  const handleExportCsv = () => {
    if (!data?.earningsEnabled) {
      toast.error('Earnings export is unavailable until earnings data is enabled.');
      return;
    }
    exportAnalyticsCsv(data, `analytics_${new Date().toISOString().slice(0, 10)}`);
  };

  const handleExportPdf = () => {
    if (!data?.earningsEnabled) {
      toast.error('Earnings export is unavailable until earnings data is enabled.');
      return;
    }
    exportAnalyticsPdf(data, `analytics_${new Date().toISOString().slice(0, 10)}`, rangeLabel);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Lifetime Analytics & Earnings</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Range: {rangeLabel}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={preset} onValueChange={handlePresetChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last 365 days</SelectItem>
                <SelectItem value="lifetime">Lifetime</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => void loadData()} disabled={loading} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button variant="outline" onClick={handleExportCsv} disabled={!data?.earningsEnabled} className="gap-2">
              <Download className="w-4 h-4" />
              CSV
            </Button>
            <Button variant="outline" onClick={handleExportPdf} disabled={!data?.earningsEnabled} className="gap-2">
              <FileText className="w-4 h-4" />
              PDF
            </Button>
          </div>
        </CardHeader>
        {!!data?.warnings.length && (
          <CardContent className="pt-0">
            {data.warnings.map((warning) => (
              <p key={warning} className="text-sm text-amber-500">
                {warning}
              </p>
            ))}
          </CardContent>
        )}
      </Card>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Lifetime Page Views</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{data?.lifetime.totalPageViews.toLocaleString() ?? '-'}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Lifetime Unique Visitors</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{data?.lifetime.uniqueVisitors.toLocaleString() ?? '-'}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Lifetime Earnings</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{data ? formatAmount(data.lifetime.totalEarnings) : '-'}</p></CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Visitors (Selected Range)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{selectedRangeVisitors.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Unique Visitors (Selected Range)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{selectedRangeUniqueVisitors.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Visitors Last 7 Days</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{(data?.visitorsLast7Days ?? 0).toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Unique: {(data?.uniqueVisitorsLast7Days ?? 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Visitors Last 30 Days</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{(data?.visitorsLast30Days ?? 0).toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Unique: {(data?.uniqueVisitorsLast30Days ?? 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Daily Visitors & Earnings</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data?.dailySeries ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line yAxisId="left" type="monotone" dataKey="visitors" stroke="hsl(var(--primary))" strokeWidth={2} />
                <Line yAxisId="left" type="monotone" dataKey="uniqueVisitors" stroke="hsl(var(--accent))" strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="earnings" stroke="hsl(var(--muted-foreground))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Earnings by Source</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data?.earningsBySource ?? []} dataKey="amount" nameKey="source" outerRadius={90} label>
                  {(data?.earningsBySource ?? []).map((entry, index) => (
                    <Cell key={entry.source} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Top Pages (Current Range)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data?.topPages ?? []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top Products (Current Range)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data?.topProducts ?? []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--accent))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className={!data?.earningsEnabled ? 'opacity-70' : ''}>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Earnings Entry' : 'Add Earnings Entry'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Sale Date</Label>
              <Input type="datetime-local" value={form.saleDate} onChange={(e) => setForm((prev) => ({ ...prev, saleDate: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input value={form.currency} onChange={(e) => setForm((prev) => ({ ...prev, currency: e.target.value }))} maxLength={10} />
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Select value={form.source} onValueChange={(value: 'manual' | 'whatsapp') => setForm((prev) => ({ ...prev, source: value }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">manual</SelectItem>
                  <SelectItem value="whatsapp">whatsapp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Product Type</Label>
              <Select value={form.productType || 'none'} onValueChange={(value) => setForm((prev) => ({ ...prev, productType: value === 'none' ? '' : value as EarningsFormState['productType'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">none</SelectItem>
                  <SelectItem value="tool">tool</SelectItem>
                  <SelectItem value="pack">pack</SelectItem>
                  <SelectItem value="course">course</SelectItem>
                  <SelectItem value="other">other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} maxLength={1000} />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => void handleSave()} className="gap-2" disabled={!data?.earningsEnabled}>
              <Plus className="w-4 h-4" />
              {editingId ? 'Update Entry' : 'Add Entry'}
            </Button>
            {editingId && (
              <Button variant="outline" onClick={resetForm}>
                Cancel Edit
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent Earnings Entries</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sale Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.recentEarnings ?? []).map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{new Date(entry.sale_date).toLocaleString()}</TableCell>
                  <TableCell>{formatAmount(entry.amount)}</TableCell>
                  <TableCell>{entry.currency}</TableCell>
                  <TableCell>{entry.source}</TableCell>
                  <TableCell>{entry.product_type ?? '-'}</TableCell>
                  <TableCell className="max-w-[240px] truncate">{entry.notes ?? '-'}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(entry)} disabled={!data?.earningsEnabled}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => void handleDelete(entry.id)} disabled={!data?.earningsEnabled}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!data?.recentEarnings.length && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No earnings entries yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsManager;
