'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProfile, useDeleteAccount } from '@/hooks/useUser';
import { useAuthStore } from '@/stores/auth';
import { api } from '@/lib/api';
import { AlertTriangle, Download } from 'lucide-react';

export default function AccountPage() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const deleteAccount = useDeleteAccount();
  const logout = useAuthStore(state => state.logout);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const handleExport = async () => {
    const { data } = await api.get('/users/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productforge_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleDelete = () => {
    if (deleteConfirm === 'DELETE') {
      deleteAccount.mutate(undefined, {
        onSuccess: () => {
          logout();
          router.push('/login');
        }
      });
    }
  };

  return (
    <div className="space-y-10 max-w-3xl">
      <div>
        <h2 className="text-xl font-semibold leading-7 text-gray-900">Account Overview</h2>
        <p className="mt-1 text-sm leading-6 text-gray-500">Manage your account data and overall presence.</p>
      </div>

      <dl className="divide-y divide-gray-100 border-t border-b border-gray-200">
        <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">User ID</dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">{profile?.id}</dd>
        </div>
        <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">Email address</dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0 flex items-center">
            {profile?.email} 
            <span className="ml-3 inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Verified</span>
          </dd>
        </div>
        <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">Member Since</dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">{new Date(profile?.created_at || '').toLocaleDateString()}</dd>
        </div>
      </dl>

      <div>
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Export Account Data</h3>
        <p className="text-sm text-gray-500 mb-4">Download a copy of your personal data, including preferences and profile information.</p>
        <button onClick={handleExport} className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
          <Download className="-ml-0.5 mr-1.5 h-4 w-4 text-gray-400" /> Export JSON
        </button>
      </div>

      <div className="border-t border-red-200 pt-8 mt-8">
        <h3 className="text-lg font-medium text-red-600 flex items-center mb-4"><AlertTriangle className="mr-2 h-5 w-5" /> Danger Zone</h3>
        <p className="text-sm text-gray-500 mb-4">Permanently delete your account and all associated personal data. Type <strong>DELETE</strong> to confirm.</p>
        <div className="flex gap-4 items-center">
          <input 
            type="text" 
            placeholder="Type DELETE" 
            value={deleteConfirm} 
            onChange={(e) => setDeleteConfirm(e.target.value)}
            className="block w-48 rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 sm:text-sm sm:leading-6" 
          />
          <button 
            disabled={deleteConfirm !== 'DELETE' || deleteAccount.isPending} 
            onClick={handleDelete}
            className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {deleteAccount.isPending ? 'Deleting...' : 'Delete Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
