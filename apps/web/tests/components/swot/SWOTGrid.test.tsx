import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SWOTGrid } from '../../../src/components/swot/SWOTGrid';

// Mock the hook
vi.mock('../../../src/hooks/useSWOT', () => ({
  useCompetitorSWOT: vi.fn(() => ({
    data: {
      id: "1",
      items: [
        { id: "1", category: "STRENGTH", title: "Test Strength", description: "Desc" }
      ]
    },
    isLoading: false,
    error: null
  })),
  useGenerateSWOT: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false
  }))
}));

describe('SWOTGrid Component', () => {
  it('renders strengths from mock data', () => {
    render(<SWOTGrid projectId="123" competitorId="456" />);
    expect(screen.getByText('Test Strength')).toBeDefined();
    expect(screen.getByText('Strengths')).toBeDefined();
    expect(screen.getByText('Weaknesses')).toBeDefined();
  });
});
