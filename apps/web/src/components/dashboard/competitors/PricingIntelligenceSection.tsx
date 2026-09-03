"use client";

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';

export function PricingIntelligenceSection({ projectId }: { projectId: string }) {
  const { data: pricing, isLoading } = useQuery({
    queryKey: ['pricing', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/pricing`);
      return data;
    },
    retry: false
  });

  if (isLoading) {
    return (
      <div className="bg-card border rounded-xl p-10 flex justify-center items-center h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!pricing || !pricing.competitor_pricing || pricing.competitor_pricing.length === 0) {
    return (
      <div className="bg-card border rounded-xl p-10 text-center text-muted-foreground">
        No pricing intelligence generated yet.
      </div>
    );
  }

  // Formatting data for chart
  const chartData = pricing.competitor_pricing.map((cp: any) => ({
    name: cp.competitor_name,
    price: cp.average_price,
    model: cp.pricing_model
  })).sort((a: any, b: any) => a.price - b.price);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover text-popover-foreground border shadow-sm p-3 rounded-lg text-sm">
          <p className="font-semibold">{label}</p>
          <p className="text-muted-foreground">Model: {payload[0].payload.model}</p>
          <div className="mt-1 font-medium text-emerald-500">
            ${payload[0].value.toFixed(2)} / mo
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Metrics Column */}
      <div className="flex flex-col gap-4">
        <div className="bg-card border rounded-xl p-5 shadow-sm">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Market Average</h3>
          <p className="text-3xl font-bold mt-2">${pricing.average_market_price.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">Benchmark monthly price</p>
        </div>
        
        <div className="bg-card border rounded-xl p-5 shadow-sm">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Lowest Price</h3>
          <p className="text-3xl font-bold mt-2">${pricing.lowest_price.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">Entry level market barrier</p>
        </div>
        
        <div className="bg-card border rounded-xl p-5 shadow-sm">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Highest Price</h3>
          <p className="text-3xl font-bold mt-2">${pricing.highest_price.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">Premium market ceiling</p>
        </div>
      </div>

      {/* Chart Column */}
      <div className="lg:col-span-2 bg-card border rounded-xl p-6 shadow-sm flex flex-col">
        <h3 className="font-semibold text-lg mb-4">Competitor Pricing Distribution</h3>
        <div className="flex-1 min-h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(value) => `$${value}`} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted))', opacity: 0.4}} />
              
              <ReferenceLine y={pricing.average_market_price} stroke="hsl(var(--destructive))" strokeDasharray="3 3">
              </ReferenceLine>
              
              <Bar dataKey="price" radius={[4, 4, 0, 0]} maxBarSize={60}>
                {chartData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill="hsl(var(--primary))" opacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
