'use client';

import { useState, useEffect } from 'react';
import { useProfile, useUpdateProfile, useUpdateAvatar } from '@/hooks/useUser';
import { Camera } from 'lucide-react';

export default function ProfilePage() {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const updateAvatar = useUpdateAvatar();

  const [formData, setFormData] = useState({
    first_name: '', last_name: '', display_name: '', bio: '',
    job_title: '', company: '', website: '', location: '', timezone: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || '', last_name: profile.last_name || '',
        display_name: profile.display_name || '', bio: profile.bio || '',
        job_title: profile.job_title || '', company: profile.company || '',
        website: profile.website || '', location: profile.location || '',
        timezone: profile.timezone || 'UTC'
      });
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(formData);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      updateAvatar.mutate(e.target.files[0]);
    }
  };

  if (isLoading) return <div>Loading profile...</div>;

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-xl font-semibold leading-7 text-gray-900">Profile Settings</h2>
        <p className="mt-1 text-sm leading-6 text-gray-500">This information will be displayed publicly so be careful what you share.</p>
      </div>

      <div className="flex items-center gap-x-6">
        <div className="relative h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200">
          {profile?.avatar_url ? (
            <img src={`http://localhost:8000${profile.avatar_url}`} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-2xl text-gray-400 font-medium">{profile?.first_name?.[0]}</span>
          )}
          <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-40 transition-all cursor-pointer group">
            <Camera className="text-white opacity-0 group-hover:opacity-100 h-8 w-8" />
            <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} />
          </label>
        </div>
        <div>
          <button type="button" className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">Change avatar</button>
          <p className="mt-2 text-xs leading-5 text-gray-500">JPG, PNG or WEBP. 5MB max.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-900">First Name</label><input type="text" value={formData.first_name} onChange={e=>setFormData({...formData, first_name: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" /></div>
          <div><label className="block text-sm font-medium text-gray-900">Last Name</label><input type="text" value={formData.last_name} onChange={e=>setFormData({...formData, last_name: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" /></div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-900">Job Title</label><input type="text" value={formData.job_title} onChange={e=>setFormData({...formData, job_title: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" /></div>
          <div><label className="block text-sm font-medium text-gray-900">Company</label><input type="text" value={formData.company} onChange={e=>setFormData({...formData, company: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" /></div>
        </div>

        <div><label className="block text-sm font-medium text-gray-900">Short Bio</label><textarea rows={3} value={formData.bio} onChange={e=>setFormData({...formData, bio: e.target.value})} maxLength={500} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" /></div>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={updateProfile.isPending} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">{updateProfile.isPending ? 'Saving...' : 'Save Profile'}</button>
        </div>
      </form>
    </div>
  );
}
