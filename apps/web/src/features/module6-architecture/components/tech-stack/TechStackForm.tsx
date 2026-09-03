import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ArchitectureStackInput, ArchitectureStack } from '../../types';
import { useGenerateArchitectureStack } from '../../api';

interface Props {
  projectId: string;
  architectureId: string;
  existingStack?: ArchitectureStack | null;
  onGenerateStart: () => void;
  onGenerateComplete: () => void;
  onCancel?: () => void;
}

export function TechStackForm({ projectId, architectureId, existingStack, onGenerateStart, onGenerateComplete, onCancel }: Props) {
  const { trigger: generateStack } = useGenerateArchitectureStack(projectId, architectureId);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<ArchitectureStackInput>({
    industry: existingStack?.industry || '',
    project_type: existingStack?.project_type || '',
    expected_users: existingStack?.expected_users || '',
    budget: existingStack?.budget || '',
    team_size: existingStack?.team_size || '',
    product_description: existingStack?.product_description || '',
    ai_requirements: existingStack?.ai_requirements || '',
    scale_requirements: existingStack?.scale_requirements || '',
    compliance_requirements: existingStack?.compliance_requirements || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    onGenerateStart();
    
    try {
      await generateStack(formData);
      onGenerateComplete();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Generation failed. Please try again.');
      onGenerateComplete(); // clear loading state
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium">{error}</div>}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Industry</label>
          <select required value={formData.industry} onChange={e => setFormData({...formData, industry: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500">
            <option value="">Select industry</option>
            <option>SaaS</option><option>FinTech</option><option>Healthcare</option><option>Education</option>
            <option>Real Estate</option><option>E-commerce</option><option>AI/ML</option><option>Developer Tools</option>
            <option>Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Project Type</label>
          <select required value={formData.project_type} onChange={e => setFormData({...formData, project_type: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500">
            <option value="">Select project type</option>
            <option>Web Application</option><option>Mobile App</option><option>AI Application</option><option>Marketplace</option>
            <option>Developer Platform</option><option>Internal Tool</option><option>Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Expected Users</label>
          <select required value={formData.expected_users} onChange={e => setFormData({...formData, expected_users: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500">
            <option value="">Select scale</option>
            <option>&lt; 1,000</option><option>1,000 – 10,000</option><option>10,000 – 100,000</option><option>100,000 – 1M</option><option>1M+</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Budget</label>
          <select required value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500">
            <option value="">Select budget</option>
            <option>&lt; $5,000</option><option>$5,000 – $20,000</option><option>$20,000 – $50,000</option><option>$50,000 – $100,000</option><option>$100,000+</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Team Size</label>
          <select required value={formData.team_size} onChange={e => setFormData({...formData, team_size: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500">
            <option value="">Select team size</option>
            <option>1 engineer</option><option>2-3 engineers</option><option>4-5 engineers</option><option>6-10 engineers</option><option>10+ engineers</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">AI Requirements (Optional)</label>
          <select value={formData.ai_requirements} onChange={e => setFormData({...formData, ai_requirements: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500">
            <option value="">No AI</option><option>Basic AI</option><option>Generative AI</option><option>RAG</option>
            <option>AI Agents</option><option>Computer Vision</option><option>Predictive ML</option>
          </select>
        </div>
      </div>

      <div className="flex gap-4 pt-4 border-t border-gray-100">
        <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
          Generate Recommendation
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-6 py-2.5 text-gray-600 font-bold hover:bg-gray-100 rounded-lg transition-colors">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
