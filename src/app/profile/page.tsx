'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { cvAPI, agentAPI } from '@/lib/api';
import { CV, Profile, Message, Conversation } from '@/types';

export default function ProfilePage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [cvs, setCvs] = useState<CV[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadData();
  }, [isAuthenticated]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadData = async () => {
    try {
      const [cvsRes, profileRes, convsRes] = await Promise.all([
        cvAPI.list(),
        cvAPI.getProfile(),
        agentAPI.getConversations(),
      ]);
      setCvs(cvsRes.data);
      setProfile(profileRes.data);
      setConversations(convsRes.data);
      if (convsRes.data.length > 0) {
        setActiveConversation(convsRes.data[0]);
        setMessages(convsRes.data[0].messages);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await cvAPI.upload(file);
      const res = await cvAPI.list();
      setCvs(res.data);
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteCV = async (id: number) => {
    try {
      await cvAPI.delete(id);
      setCvs(cvs.filter((cv) => cv.id !== id));
    } catch (error) {
      console.error('Error deleting CV:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    const userMessage = input;
    setInput('');
    
    const newMessages = [...messages, { role: 'user' as const, content: userMessage }];
    setMessages(newMessages);
    
    try {
      const res = await agentAPI.chat(userMessage, activeConversation?.id);
      const response = res.data;
      setMessages(response.message ? [...newMessages, { role: 'assistant', content: response.message }] : newMessages);
      
      if (response.conversation_id !== activeConversation?.id) {
        const convsRes = await agentAPI.getConversations();
        setConversations(convsRes.data);
        const newConv = convsRes.data.find((c: Conversation) => c.id === response.conversation_id);
        if (newConv) setActiveConversation(newConv);
      }
      
      if (response.profile_updated) {
        const profileRes = await cvAPI.getProfile();
        setProfile(profileRes.data);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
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
      <h1 className="text-2xl font-bold text-gray-900">Profile & Chat</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Your Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Summary</label>
                <p className="mt-1 text-sm text-gray-500">{profile?.summary || 'Not set'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Skills</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {profile?.skills?.length ? (
                    profile.skills.map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No skills added</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Experience</label>
                <p className="mt-1 text-sm text-gray-500">
                  {profile?.experience?.length ? `${profile.experience.length} entries` : 'No experience added'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Upload CV</h2>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <p className="text-sm text-gray-500">
                    {uploading ? 'Uploading...' : 'Click to upload PDF or DOCX'}
                  </p>
                </div>
                <input type="file" className="hidden" accept=".pdf,.docx" onChange={handleFileUpload} disabled={uploading} />
              </label>
            </div>
            {cvs.length > 0 && (
              <div className="mt-4 space-y-2">
                {cvs.map((cv) => (
                  <div key={cv.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700">{cv.original_filename}</span>
                    <button
                      onClick={() => handleDeleteCV(cv.id)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Chat with AI Agent</h2>
          <div className="h-96 flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-2">
              {messages.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  Start a conversation to build your profile. Tell me about your work experience, skills, and projects.
                </p>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg ${
                      msg.role === 'user' ? 'bg-blue-100 ml-auto max-w-[80%]' : 'bg-gray-100 mr-auto max-w-[80%]'
                    }`}
                  >
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={sending}
              />
              <button
                onClick={handleSendMessage}
                disabled={sending || !input.trim()}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Send'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
