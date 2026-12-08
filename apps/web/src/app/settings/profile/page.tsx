'use client';

import { useState, useEffect, useRef } from 'react';
import { useProfile, useUpdateProfile, useUpdateAvatar } from '@/hooks/useUser';
import { getApiErrorMessage, resolveApiAssetUrl } from '@/lib/api';
import { Camera } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const updateAvatar = useUpdateAvatar();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    display_name: '',
    bio: '',
    job_title: '',
    company: '',
    website: '',
    location: '',
    timezone: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        display_name: profile.display_name || '',
        bio: profile.bio || '',
        job_title: profile.job_title || '',
        company: profile.company || '',
        website: profile.website || '',
        location: profile.location || '',
        timezone: profile.timezone || 'UTC',
      });
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string | null> = {
      ...formData,
      website: formData.website.trim() ? formData.website.trim() : null,
    };
    updateProfile.mutate(payload, {
      onSuccess: () => toast.success('Profile updated'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update profile')),
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      updateAvatar.mutate(e.target.files[0], {
        onSuccess: () => toast.success('Avatar updated'),
        onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to upload avatar')),
      });
    }
  };

  if (isLoading) return <div className="text-sm text-slate-500">Loading profile...</div>;

  const avatarSrc = resolveApiAssetUrl(profile?.avatar_url);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Profile Settings</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Update your identity details shared across your organization workspaces.
        </p>
      </div>

      <div className="flex items-center gap-x-6">
        <div className="relative h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700">
          {avatarSrc ? (
            <img src={avatarSrc} alt="User avatar" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xl text-slate-500 font-medium">{profile?.first_name?.[0] || 'U'}</span>
          )}
          <label
            aria-label="Upload avatar image"
            className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 transition-all cursor-pointer group"
          >
            <Camera className="text-white opacity-0 group-hover:opacity-100 h-6 w-6" />
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
            />
          </label>
        </div>
        <div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={updateAvatar.isPending}
            className="rounded-lg bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
          >
            {updateAvatar.isPending ? 'Uploading...' : 'Change avatar'}
          </button>
          <p className="mt-2 text-xs text-slate-500">JPG, PNG or WEBP. 2MB max.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="first_name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              First Name
            </label>
            <input
              id="first_name"
              type="text"
              required
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="last_name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Last Name
            </label>
            <input
              id="last_name"
              type="text"
              required
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="job_title" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Job Title
            </label>
            <input
              id="job_title"
              type="text"
              value={formData.job_title}
              onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="company" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Company
            </label>
            <input
              id="company"
              type="text"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="bio" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Short Bio
          </label>
          <textarea
            id="bio"
            rows={3}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            maxLength={500}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {updateProfile.isPending ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
