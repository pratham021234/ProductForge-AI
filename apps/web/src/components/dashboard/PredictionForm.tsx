import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const predictionSchema = z.object({
  industry: z.string().min(1, "Industry is required"),
  market_size: z.number().min(1000, "Market size must be positive"),
  competition_score: z.number().min(0).max(100, "Score between 0-100"),
  pricing_model: z.string().min(1, "Pricing model is required"),
  target_users: z.string().min(1, "Target users is required"),
  team_size: z.number().min(1, "Team size must be at least 1"),
  funding_stage: z.string().min(1, "Funding stage is required")
});

type PredictionFormData = z.infer<typeof predictionSchema>;

interface PredictionFormProps {
  onSubmit: (data: PredictionFormData) => void;
  isLoading: boolean;
}

export function PredictionForm({ onSubmit, isLoading }: PredictionFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<PredictionFormData>({
    resolver: zodResolver(predictionSchema),
    defaultValues: {
      industry: "SaaS",
      market_size: 1000000,
      competition_score: 50,
      pricing_model: "Subscription",
      target_users: "B2B",
      team_size: 2,
      funding_stage: "Bootstrapped"
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border bg-card text-card-foreground shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Startup Characteristics</h2>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Industry</label>
          <input 
            {...register("industry")} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            placeholder="e.g. SaaS"
          />
          {errors.industry && <p className="text-xs text-red-500">{errors.industry.message}</p>}
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Market Size ($)</label>
          <input 
            type="number"
            {...register("market_size", { valueAsNumber: true })} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
          />
          {errors.market_size && <p className="text-xs text-red-500">{errors.market_size.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Competition Score (0-100)</label>
          <input 
            type="number"
            {...register("competition_score", { valueAsNumber: true })} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
          />
          {errors.competition_score && <p className="text-xs text-red-500">{errors.competition_score.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Pricing Model</label>
          <input 
            {...register("pricing_model")} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            placeholder="e.g. Subscription"
          />
          {errors.pricing_model && <p className="text-xs text-red-500">{errors.pricing_model.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Target Users</label>
          <input 
            {...register("target_users")} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            placeholder="e.g. B2B, SMBs"
          />
          {errors.target_users && <p className="text-xs text-red-500">{errors.target_users.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Team Size</label>
          <input 
            type="number"
            {...register("team_size", { valueAsNumber: true })} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
          />
          {errors.team_size && <p className="text-xs text-red-500">{errors.team_size.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Funding Stage</label>
          <input 
            {...register("funding_stage")} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            placeholder="e.g. Bootstrapped, Seed"
          />
          {errors.funding_stage && <p className="text-xs text-red-500">{errors.funding_stage.message}</p>}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isLoading}
        className="mt-4 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full"
      >
        {isLoading ? "Analyzing..." : "Generate Prediction"}
      </button>
    </form>
  );
}
