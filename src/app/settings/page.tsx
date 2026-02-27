'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { usersAPI } from '@/lib/api';
import { UserSettings } from '@/types';

interface UsageStats {
  total_requests: number;
  total_tokens_input: number;
  total_tokens_output: number;
  total_estimated_cost: number;
  success_count: number;
  failure_count: number;
  provider_breakdown: {
    provider: string;
    count: number;
    cost: number;
  }[];
}

export default function SettingsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [formData, setFormData] = useState({
    openai_key: '',
    anthropic_key: '',
    azure_api_key: '',
    azure_endpoint: '',
    azure_deployment: '',
    ollama_url: 'http://localhost:11434',
    default_provider: 'openai',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadSettings();
  }, [isAuthenticated]);

  const loadSettings = async () => {
    try {
      const [settingsRes, usageRes] = await Promise.all([
        usersAPI.getSettings(),
        usersAPI.getUsage()
      ]);
      setSettings(settingsRes.data);
      setUsageStats(usageRes.data);
      setFormData({
        openai_key: settingsRes.data.openai_key || '',
        anthropic_key: settingsRes.data.anthropic_key || '',
        azure_api_key: settingsRes.data.azure_api_key || '',
        azure_endpoint: settingsRes.data.azure_endpoint || '',
        azure_deployment: settingsRes.data.azure_deployment || '',
        ollama_url: settingsRes.data.ollama_url || 'http://localhost:11434',
        default_provider: settingsRes.data.default_provider || 'openai',
      });
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await usersAPI.updateSettings(formData);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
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
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <div className="bg-white rounded-lg shadow p-6 space-y-6">
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">LLM Provider Configuration</h2>
          <p className="text-sm text-gray-500 mb-6">
            Configure your preferred LLM provider. You can use your own API keys for OpenAI and Anthropic, 
            or use local Ollama. Your API keys are stored securely and never shared.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Default Provider</label>
          <select
            value={formData.default_provider}
            onChange={(e) => setFormData({ ...formData, default_provider: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic (Claude)</option>
            <option value="ollama">Ollama (Local)</option>
            <option value="azure">Azure OpenAI</option>
          </select>
        </div>

        {formData.default_provider === 'openai' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">OpenAI API Key</label>
            <input
              type="password"
              value={formData.openai_key}
              onChange={(e) => setFormData({ ...formData, openai_key: e.target.value })}
              placeholder="sk-..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">Get your API key from platform.openai.com</p>
          </div>
        )}

        {formData.default_provider === 'anthropic' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Anthropic API Key</label>
            <input
              type="password"
              value={formData.anthropic_key}
              onChange={(e) => setFormData({ ...formData, anthropic_key: e.target.value })}
              placeholder="sk-ant-..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">Get your API key from console.anthropic.com</p>
          </div>
        )}

        {formData.default_provider === 'ollama' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ollama URL</label>
            <input
              type="text"
              value={formData.ollama_url}
              onChange={(e) => setFormData({ ...formData, ollama_url: e.target.value })}
              placeholder="http://localhost:11434"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">Ensure Ollama is running locally</p>
          </div>
        )}

        {formData.default_provider === 'azure' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Azure OpenAI Endpoint</label>
              <input
                type="text"
                value={formData.azure_endpoint}
                onChange={(e) => setFormData({ ...formData, azure_endpoint: e.target.value })}
                placeholder="https://your-resource.openai.azure.com/"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Azure API Key</label>
              <input
                type="password"
                value={formData.azure_api_key}
                onChange={(e) => setFormData({ ...formData, azure_api_key: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Azure Deployment Name</label>
              <input
                type="text"
                value={formData.azure_deployment}
                onChange={(e) => setFormData({ ...formData, azure_deployment: e.target.value })}
                placeholder="gpt-4"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </>
        )}

        <div className="flex items-center gap-4 pt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {saved && <span className="text-sm text-green-600">Settings saved successfully!</span>}
        </div>
      </div>

      {usageStats && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Usage Statistics</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">{usageStats.total_requests}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Tokens In</p>
              <p className="text-2xl font-bold text-gray-900">{usageStats.total_tokens_input.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Tokens Out</p>
              <p className="text-2xl font-bold text-gray-900">{usageStats.total_tokens_output.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Est. Cost</p>
              <p className="text-2xl font-bold text-gray-900">${usageStats.total_estimated_cost.toFixed(4)}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Provider Breakdown</h3>
            <div className="space-y-2">
              {usageStats.provider_breakdown.map((provider) => (
                <div key={provider.provider} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-900 capitalize">{provider.provider}</span>
                  <div className="flex gap-4">
                    <span className="text-sm text-gray-500">{provider.count} requests</span>
                    <span className="text-sm text-gray-900">${provider.cost.toFixed(4)}</span>
                  </div>
                </div>
              ))}
              {usageStats.provider_breakdown.length === 0 && (
                <p className="text-sm text-gray-500">No usage data yet</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
