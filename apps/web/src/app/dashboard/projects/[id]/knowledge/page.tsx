'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, FileText, Loader2, MessageSquare, Search, Upload } from 'lucide-react';
import { api, getApiErrorMessage } from '@/lib/api';
import { useProject } from '@/hooks/useProjects';
import { toast } from 'sonner';

interface KnowledgeDocument {
  id: string;
  title: string;
  document_type: string;
  file_name?: string;
  status?: string;
  created_at: string;
}

interface SearchHit {
  document_id?: string;
  title?: string;
  content?: string;
  score?: number;
}

export default function ProjectKnowledgeBasePage() {
  const params = useParams();
  const projectId = String(params?.id || '');
  const queryClient = useQueryClient();
  const { data: project } = useProject(projectId);

  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('research');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchHit[] | null>(null);
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);

  const { data: documents, isLoading } = useQuery<KnowledgeDocument[]>({
    queryKey: ['knowledge-documents', projectId],
    queryFn: async () => {
      const { data } = await api.get<KnowledgeDocument[]>(`/knowledge/projects/${projectId}/documents`);
      return data;
    },
    enabled: !!projectId,
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error('Select a file to upload.');
      const formData = new FormData();
      formData.append('project_id', projectId);
      formData.append('title', title.trim() || selectedFile.name);
      formData.append('document_type', docType);
      formData.append('file', selectedFile);
      const { data } = await api.post('/knowledge/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      toast.success('Document queued for indexing');
      setTitle('');
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ['knowledge-documents', projectId] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to upload document')),
  });

  const searchMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.get<{ query: string; results: SearchHit[] }>('/knowledge/search', {
        params: { project_id: projectId, query: searchQuery.trim(), limit: 5 },
      });
      return data.results || [];
    },
    onSuccess: (hits) => setSearchResults(hits),
    onError: (err) => toast.error(getApiErrorMessage(err, 'Knowledge search failed')),
  });

  const chatMutation = useMutation({
    mutationFn: async (prompt: string) => {
      const { data } = await api.post<{ answer: string; conversation_id: string }>('/knowledge/chat', {
        project_id: projectId,
        question: prompt,
        conversation_id: conversationId,
      });
      return data;
    },
    onSuccess: (res, prompt) => {
      setConversationId(res.conversation_id);
      setChatHistory((prev) => [
        ...prev,
        { role: 'user', content: prompt },
        { role: 'assistant', content: res.answer },
      ]);
      setQuestion('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to query knowledge base')),
  });

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href={`/dashboard/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {project?.name || 'Project'}</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Knowledge Base
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Upload project documents (PDF, DOCX, TXT, MD), run semantic retrieval, and ask grounded questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Upload className="h-4 w-4 text-blue-600" />
              <span>Upload Document</span>
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                uploadMutation.mutate();
              }}
              className="space-y-3"
            >
              <input
                type="text"
                placeholder="Document title (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <select
                aria-label="Document type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="research">Customer Research</option>
                <option value="market">Market Brief</option>
                <option value="spec">Technical Specification</option>
              </select>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-600 dark:text-slate-300"
              />
              <button
                type="submit"
                disabled={!selectedFile || uploadMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {uploadMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{uploadMutation.isPending ? 'Uploading...' : 'Upload & Index'}</span>
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600" />
              <span>Indexed Documents</span>
            </h2>
            {isLoading ? (
              <p className="text-xs text-slate-500">Loading documents...</p>
            ) : !documents || documents.length === 0 ? (
              <p className="text-xs text-slate-500">No documents uploaded for this project yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {documents.map((doc) => (
                  <li key={doc.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white truncate">{doc.title}</p>
                      <p className="text-[11px] text-slate-500">{doc.document_type}</p>
                    </div>
                    <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                      {doc.status || 'uploaded'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Search className="h-4 w-4 text-blue-600" />
              <span>Semantic Search</span>
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) searchMutation.mutate();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Search project knowledge..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={searchMutation.isPending}
                className="rounded-lg bg-slate-900 dark:bg-slate-800 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {searchMutation.isPending ? 'Searching...' : 'Search'}
              </button>
            </form>
            {searchResults && (
              <div className="space-y-2 pt-2">
                {searchResults.length === 0 ? (
                  <p className="text-xs text-slate-500">No matching passages found.</p>
                ) : (
                  searchResults.map((hit, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                      <p className="font-medium text-slate-900 dark:text-white">{hit.title || 'Passage'}</p>
                      <p className="text-slate-600 dark:text-slate-400">{hit.content}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              <span>Project Knowledge Q&amp;A</span>
            </h2>
            <div className="max-h-72 overflow-y-auto space-y-3">
              {chatHistory.length === 0 ? (
                <p className="text-xs text-slate-500">Ask a question grounded in this project&apos;s uploaded documents.</p>
              ) : (
                chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg p-3 text-xs ${
                      msg.role === 'user'
                        ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 ml-8'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 mr-8'
                    }`}
                  >
                    <p className="font-semibold mb-1 capitalize">{msg.role}</p>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (question.trim()) chatMutation.mutate(question.trim());
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Ask a question..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={chatMutation.isPending || !question.trim()}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {chatMutation.isPending ? 'Thinking...' : 'Ask'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
