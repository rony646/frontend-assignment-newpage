'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { FOCUS_RING } from '@/components/ui/focus';
import { TextInput } from '@/components/ui/TextInput';

type ComposerProps = {
  streaming: boolean;
  suggestions: readonly string[];
  onAsk: (question: string) => void;
  onStop: () => void;
};

export function Composer({ streaming, suggestions, onAsk, onStop }: ComposerProps) {
  const [draft, setDraft] = useState('');
  const question = draft.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (streaming || !question) {
      return;
    }
    onAsk(question);
    setDraft('');
  }

  return (
    <div className="flex flex-col gap-3 border-t border-line-soft px-3.5 py-3">
      <form onSubmit={submit} className="flex items-end gap-2">
        <div className="flex-1">
          <TextInput
            label="Ask about the data"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="w-full"
          />
        </div>
        {streaming ? (
          <Button variant="primary" onClick={onStop}>
            Stop
          </Button>
        ) : (
          <Button type="submit" variant="primary" disabled={!question}>
            Send
          </Button>
        )}
      </form>
      <ul aria-label="Suggested questions" className="flex flex-wrap gap-1.5">
        {suggestions.map((suggestion) => (
          <li key={suggestion}>
            <button
              type="button"
              onClick={() => onAsk(suggestion)}
              className={`rounded-full border border-line bg-card px-2.5 py-1 text-left text-label text-muted hover:bg-line-soft hover:text-ink ${FOCUS_RING}`}
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
