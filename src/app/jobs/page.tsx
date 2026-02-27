'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { agentAPI } from '@/lib/api';
import { TailoredCV } from '@/types';

export default function JobsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [jobDescription, setJobDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [tailoredCvs, setTailoredCvs] = useState<TailoredCV[]>([]);
  const [selectedCV, setSelectedCV] = useState<TailoredCV | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadTailoredCVs();
  }, [isAuthenticated]);

  const loadTailoredCVs = async () => {
    try {
      const res = await agentAPI.listTailored();
      setTailoredCvs(res.data);
    } catch (error) {
      console.error('Error loading tailored CVs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!jobDescription.trim() || generating) return;
    setGenerating(true);
    try {
      const res = await agentAPI.tailorCV(jobDescription);
      setTailoredCvs([res.data, ...tailoredCvs]);
      setSelectedCV(res.data);
      setJobDescription('');
    } catch (error) {
      console.error('Error generating tailored CV:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async (cvId: number, filename: string) => {
    try {
      const response = await agentAPI.exportPDF(cvId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${filename}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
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
      <h1 className="text-2xl font-bold text-gray-900">Tailor Your CV</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Paste Job Description</h2>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              rows={10}
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleGenerate}
              disabled={generating || !jobDescription.trim()}
              className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {generating ? 'Generating...' : 'Generate Tailored CV'}
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Previous Tailored CVs</h2>
            {tailoredCvs.length === 0 ? (
              <p className="text-sm text-gray-500">No tailored CVs yet</p>
            ) : (
              <div className="space-y-2">
                {tailoredCvs.map((cv) => (
                  <button
                    key={cv.id}
                    onClick={() => setSelectedCV(cv)}
                    className={`w-full text-left p-3 rounded-lg border ${
                      selectedCV?.id === cv.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {cv.job_description.slice(0, 50)}...
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(cv.created_at).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Tailored CV</h2>
          {selectedCV ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Description</label>
                <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 max-h-40 overflow-y-auto">
                  {selectedCV.job_description}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tailored CV</label>
                <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-800 whitespace-pre-wrap max-h-96 overflow-y-auto">
                  {selectedCV.tailored_content}
                </div>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(selectedCV.tailored_content)}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={() => handleDownloadPDF(selectedCV.id, 'tailored_cv')}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Download PDF
              </button>
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-8">
              Select a tailored CV or generate a new one
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
