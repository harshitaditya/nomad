import { useState } from 'react';
import { AlertCircle, Bus, CheckCircle2, Gem, Send, X } from 'lucide-react';

interface SuggestUpdateModalProps {
  open: boolean;
  onClose: () => void;
  regionSlug: string;
  regionName: string;
  spotSlug: string;
  spotName: string;
}

export function SuggestUpdateModal({
  open,
  onClose,
  regionSlug,
  regionName,
  spotSlug,
  spotName,
}: SuggestUpdateModalProps) {
  const [submissionType, setSubmissionType] = useState<'bus_update' | 'hidden_place'>('bus_update');
  const [placeName, setPlaceName] = useState(spotName);
  const [details, setDetails] = useState('');
  const [sourceNote, setSourceNote] = useState('');
  const [submittedBy, setSubmittedBy] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/community/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionType,
          regionSlug,
          spotSlug: submissionType === 'bus_update' ? spotSlug : null,
          placeName,
          details,
          sourceNote,
          submittedBy,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, message: json.error || 'Could not submit right now.' });
        return;
      }
      setFeedback({ ok: true, message: json.message });
      setDetails('');
      setSourceNote('');
    } catch {
      setFeedback({ ok: false, message: 'Network error while submitting update.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-700 bg-white dark:bg-indigoNight-900 p-4 sm:p-6 space-y-4 shadow-xl anim-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Keep Nomad Up to Date
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Region: {regionName} &bull; Saved to Supabase for review before going live
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg border border-sand-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setSubmissionType('bus_update');
                setPlaceName(spotName);
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border font-semibold cursor-pointer transition ${
                submissionType === 'bus_update'
                  ? 'border-peacock-500 bg-peacock-500 text-white'
                  : 'border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Bus className="w-4 h-4" />
              <span>Bus Timing Update</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmissionType('hidden_place');
                setPlaceName('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border font-semibold cursor-pointer transition ${
                submissionType === 'hidden_place'
                  ? 'border-terracotta-500 bg-terracotta-500 text-white'
                  : 'border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Gem className="w-4 h-4" />
              <span>New Hidden Place</span>
            </button>
          </div>

          <div>
            <label htmlFor="subPlace" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              {submissionType === 'bus_update' ? 'Spot / Bus Route Name' : 'Hidden Place Name'}
            </label>
            <input
              id="subPlace"
              type="text"
              required
              value={placeName}
              onChange={(e) => setPlaceName(e.target.value)}
              placeholder={submissionType === 'bus_update' ? 'e.g. Hosapete → Hampi Shuttle' : 'e.g. Nako Lake'}
              className="w-full px-3 py-2.5 rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
          </div>

          <div>
            <label htmlFor="subDetails" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              {submissionType === 'bus_update'
                ? 'Updated Bus Timings / Fare / Operator'
                : 'About the Place + Nearest Railway Station & Bus Details'}
            </label>
            <textarea
              id="subDetails"
              required
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={
                submissionType === 'bus_update'
                  ? 'e.g. HRTC morning bus from Kaza to Mudh now leaves at 3:30 PM daily, ~₹120 fare.'
                  : 'Share why this place is special and how to reach it by train or local bus.'
              }
              className="w-full px-3 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="subSource" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Where did you verify this? (Optional)
              </label>
              <input
                id="subSource"
                type="text"
                value={sourceNote}
                onChange={(e) => setSourceNote(e.target.value)}
                placeholder="e.g. Kaza Bus Stand board"
                className="w-full px-3 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>
            <div>
              <label htmlFor="subBy" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Your Name (Optional)
              </label>
              <input
                id="subBy"
                type="text"
                value={submittedBy}
                onChange={(e) => setSubmittedBy(e.target.value)}
                placeholder="Traveler name"
                className="w-full px-3 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 flex items-start gap-2 text-xs ${
                feedback.ok
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-sand-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit for Review'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
