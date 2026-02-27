'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/auth-store';
import { cvAPI } from '@/lib/api';
import { CV, Profile } from '@/types';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [cvs, setCvs] = useState<CV[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadData();
  }, [isAuthenticated]);

  const loadData = async () => {
    try {
      const [cvsRes, profileRes] = await Promise.all([
        cvAPI.list(),
        cvAPI.getProfile(),
      ]);
      setCvs(cvsRes.data);
      setProfile(profileRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const profileCompletion = () => {
    if (!profile) return 0;
    let score = 0;
    if (profile.summary) score += 25;
    if (profile.skills && profile.skills.length > 0) score += 25;
    if (profile.experience && profile.experience.length > 0) score += 25;
    if (profile.education && profile.education.length > 0) score += 25;
    return score;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white overflow-hidden rounded-lg shadow p-5">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Profile Completion</h3>
          <div className="flex items-center">
            <div className="flex-1 bg-gray-200 rounded-full h-4">
              <div
                className="bg-blue-600 h-4 rounded-full transition-all"
                style={{ width: `${profileCompletion()}%` }}
              />
            </div>
            <span className="ml-3 text-sm text-gray-600">{profileCompletion()}%</span>
          </div>
          <Link
            href="/profile"
            className="mt-3 block text-sm text-blue-600 hover:text-blue-500"
          >
            Complete your profile &rarr;
          </Link>
        </div>

        <div className="bg-white overflow-hidden rounded-lg shadow p-5">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Uploaded CVs</h3>
          <p className="text-3xl font-bold text-gray-900">{cvs.length}</p>
          <Link
            href="/profile"
            className="mt-3 block text-sm text-blue-600 hover:text-blue-500"
          >
            Upload a new CV &rarr;
          </Link>
        </div>

        <div className="bg-white overflow-hidden rounded-lg shadow p-5">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Tailored CVs</h3>
          <Link
            href="/jobs"
            className="mt-3 block text-sm text-blue-600 hover:text-blue-500"
          >
            Create a tailored CV &rarr;
          </Link>
        </div>
      </div>

      <div className="bg-white overflow-hidden rounded-lg shadow">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Quick Start</h3>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
          <dl className="sm:divide-y sm:divide-gray-200">
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">1. Upload your CV</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                Upload your existing CV to get started. We&apos;ll parse it to extract your information.
              </dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">2. Build your profile</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                Chat with our AI agent to enrich your profile with skills and experience.
              </dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">3. Tailor to jobs</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                Paste any job description and get a tailored CV in seconds.
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
