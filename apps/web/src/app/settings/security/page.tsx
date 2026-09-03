'use client';

import { useState } from 'react';
import { useChangePassword } from '@/hooks/useUser';
import { ShieldCheck } from 'lucide-react';

export default function SecurityPage() {
  const changePassword = useChangePassword();
  const [pwdForm, setPwdForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const calculateStrength = (pwd: string) => {
    if (pwd.length === 0) return { label: '', color: 'bg-gray-200', width: 'w-0' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score < 2) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/3' };
    if (score === 2 || score === 3) return { label: 'Medium', color: 'bg-yellow-500', width: 'w-2/3' };
    return { label: 'Strong', color: 'bg-green-500', width: 'w-full' };
  };

  const strength = calculateStrength(pwdForm.new_password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (pwdForm.new_password !== pwdForm.confirm) {
      setError('Passwords do not match');
      return;
    }
    
    changePassword.mutate(
      { current_password: pwdForm.current_password, new_password: pwdForm.new_password },
      {
        onSuccess: () => {
          setSuccess('Password updated successfully. All other sessions have been logged out.');
          setPwdForm({ current_password: '', new_password: '', confirm: '' });
        },
        onError: (err: any) => setError(err.response?.data?.detail || 'Failed to update password')
      }
    );
  };

  return (
    <div className="space-y-10 max-w-2xl">
      <div>
        <h2 className="text-xl font-semibold leading-7 text-gray-900">Security Settings</h2>
        <p className="mt-1 text-sm leading-6 text-gray-500">Manage your password and active sessions.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 p-3 rounded-md text-sm flex items-center"><ShieldCheck className="mr-2 h-5 w-5" />{success}</div>}

        <div><label className="block text-sm font-medium text-gray-900">Current Password</label><input required type="password" value={pwdForm.current_password} onChange={e=>setPwdForm({...pwdForm, current_password: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" /></div>
        
        <div>
          <label className="block text-sm font-medium text-gray-900">New Password</label>
          <input required type="password" value={pwdForm.new_password} onChange={e=>setPwdForm({...pwdForm, new_password: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" />
          {pwdForm.new_password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden"><div className={`h-full transition-all ${strength.color} ${strength.width}`}></div></div>
              <span className="text-xs text-gray-500 w-12">{strength.label}</span>
            </div>
          )}
        </div>
        
        <div><label className="block text-sm font-medium text-gray-900">Confirm Password</label><input required type="password" value={pwdForm.confirm} onChange={e=>setPwdForm({...pwdForm, confirm: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" /></div>
        
        <div className="flex justify-end">
          <button type="submit" disabled={changePassword.isPending} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">{changePassword.isPending ? 'Updating...' : 'Change Password'}</button>
        </div>
      </form>
    </div>
  );
}
