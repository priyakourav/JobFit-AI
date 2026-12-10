'use client';
import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const STATUS_STYLES = {
  strong: 'bg-green-100 text-green-800 border-green-300',
  partial: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  missing: 'bg-red-100 text-red-800 border-red-300',
};

export default function Home() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleAnalyze() {
    setError('');
    setResult(null);
    if (!file) return setError('Please upload your resume (PDF).');
    if (jd.trim().length < 50) return setError('Please paste a longer job description.');

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jd', jd);
      const res = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const count = (status) =>
    result ? result.requirements.filter((r) => r.status === status).length : 0;

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">JobFit AI</h1>
        <p className="mt-1 text-gray-600">
          Upload your resume, paste a job description, and see how well you match.
        </p>

        <div className="mt-8 space-y-4 rounded-xl border bg-white p-5 shadow-sm">
          <div>
            <label className="block text-sm font-medium">Resume (PDF)</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files[0] || null)}
              className="mt-1 block w-full text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Job description</label>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={8}
              placeholder="Paste the job description here..."
              className="mt-1 w-full rounded-md border p-2 text-sm"
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Analyzing... (this takes ~30 seconds)' : 'Analyze'}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        {result && (
          <div className="mt-8 space-y-4">
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-blue-600 text-2xl font-bold">
                  {result.matchScore}
                </div>
                <div>
                  <p className="font-semibold">Match score</p>
                  <p className="text-sm text-gray-600">
                    {count('strong')} strong · {count('partial')} partial · {count('missing')} missing
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm">{result.summary}</p>
            </div>

            {result.requirements.map((r, i) => (
              <div key={i} className="rounded-xl border bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">{r.skill}</h3>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[r.status] || ''}`}
                  >
                    {r.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-700">{r.reason}</p>
                <p className="mt-2 text-sm">
                  <span className="font-medium">Suggestion: </span>
                  {r.suggestion}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}