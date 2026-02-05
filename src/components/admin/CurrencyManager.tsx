import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Coins, Save, RefreshCw } from 'lucide-react';

interface CurrencyRate {
  id: string;
  currency_code: string;
  currency_name: string;
  symbol: string;
  rate_to_pkr: number;
  is_default: boolean;
}

const CurrencyManager = () => {
  const [currencies, setCurrencies] = useState<CurrencyRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editedRates, setEditedRates] = useState<Record<string, number>>({});

  const fetchCurrencies = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('currency_rates')
      .select('*')
      .order('is_default', { ascending: false });

    if (error) {
      toast.error('Failed to load currencies');
    } else if (data) {
      setCurrencies(data);
      const rates: Record<string, number> = {};
      data.forEach(c => {
        rates[c.id] = c.rate_to_pkr;
      });
      setEditedRates(rates);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const handleRateChange = (id: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    setEditedRates(prev => ({ ...prev, [id]: numValue }));
  };

  const handleSave = async (currency: CurrencyRate) => {
    const newRate = editedRates[currency.id];
    if (newRate === currency.rate_to_pkr) {
      toast.info('No changes to save');
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('currency_rates')
      .update({ rate_to_pkr: newRate })
      .eq('id', currency.id);

    if (error) {
      toast.error('Failed to update rate');
    } else {
      toast.success(`${currency.currency_code} rate updated successfully`);
      fetchCurrencies();
    }
    setSaving(false);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    let hasError = false;

    for (const currency of currencies) {
      const newRate = editedRates[currency.id];
      if (newRate !== currency.rate_to_pkr) {
        const { error } = await supabase
          .from('currency_rates')
          .update({ rate_to_pkr: newRate })
          .eq('id', currency.id);

        if (error) {
          hasError = true;
          toast.error(`Failed to update ${currency.currency_code}`);
        }
      }
    }

    if (!hasError) {
      toast.success('All currency rates updated successfully');
    }
    
    fetchCurrencies();
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Coins className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Currency Rates</h2>
            <p className="text-sm text-muted-foreground">
              Manage conversion rates (how much PKR = 1 unit of currency)
            </p>
          </div>
        </div>
        <Button onClick={handleSaveAll} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save All'}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {currencies.map((currency) => (
          <Card key={currency.id} className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-lg">
                <span className="flex items-center gap-2">
                  <span className="text-2xl">{currency.symbol}</span>
                  <span>{currency.currency_code}</span>
                </span>
                {currency.is_default && (
                  <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                    Default
                  </span>
                )}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{currency.currency_name}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`rate-${currency.id}`}>
                  {currency.is_default ? 'Base Rate (PKR)' : `1 ${currency.currency_code} = PKR`}
                </Label>
                <div className="flex gap-2">
                  <Input
                    id={`rate-${currency.id}`}
                    type="number"
                    step="0.01"
                    value={editedRates[currency.id] || ''}
                    onChange={(e) => handleRateChange(currency.id, e.target.value)}
                    disabled={currency.is_default}
                    className="flex-1"
                  />
                  {!currency.is_default && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleSave(currency)}
                      disabled={saving}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {!currency.is_default && (
                  <p className="text-xs text-muted-foreground">
                    Example: Rs 1000 = {currency.symbol}
                    {(1000 / (editedRates[currency.id] || 1)).toFixed(2)}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-secondary/30 border-border/50">
        <CardContent className="py-4">
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> PKR is the base currency. For other currencies, enter how many PKR equals 1 unit of that currency. 
            For example, if 1 USDT = 278.50 PKR, enter 278.50 for USDT.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CurrencyManager;
