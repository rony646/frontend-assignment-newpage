import type { AnswerKind, Citation, Confidence, StreamEvent } from '@/lib/schemas/stream';

export type AnswerStatus = 'idle' | 'streaming' | 'done' | 'stopped' | 'error';

export type AnswerState = {
  status: AnswerStatus;
  text: string;
  kind: AnswerKind | null;
  citations: Citation[];
  confidence: Confidence | null;
  errorMessage: string | null;
};

export type AnswerAction =
  | { type: 'start' }
  | { type: 'event'; event: StreamEvent }
  | { type: 'fail'; message: string }
  | { type: 'stop' };

export const initialAnswerState: AnswerState = {
  status: 'idle',
  text: '',
  kind: null,
  citations: [],
  confidence: null,
  errorMessage: null,
};

function failed(state: AnswerState, message: string): AnswerState {
  return { ...state, status: 'error', kind: 'error', errorMessage: message };
}

function applyEvent(state: AnswerState, event: StreamEvent): AnswerState {
  switch (event.type) {
    case 'token':
      return { ...state, text: state.text + event.value };
    case 'done':
      return {
        ...state,
        status: 'done',
        kind: event.kind,
        citations: event.citations,
        confidence: event.confidence,
      };
    case 'error':
      return failed(state, event.message);
  }
}

export function answerReducer(state: AnswerState, action: AnswerAction): AnswerState {
  if (action.type === 'start') {
    return { ...initialAnswerState, status: 'streaming' };
  }
  if (state.status !== 'streaming') {
    return state;
  }
  switch (action.type) {
    case 'event':
      return applyEvent(state, action.event);
    case 'fail':
      return failed(state, action.message);
    case 'stop':
      return { ...state, status: 'stopped' };
  }
}
