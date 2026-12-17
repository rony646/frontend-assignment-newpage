'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import { sendVitals } from '@/lib/observability/send-report';
import type { ChatRequest } from '@/lib/schemas/chat';

import {
  answerReducer,
  initialAnswerState,
  type AnswerAction,
  type AnswerState,
} from './answer-reducer';
import { readAnswerStream } from './read-answer-stream';
import { createStreamMetrics, type ObserveStream } from './stream-metrics';

export type AnswerStream = AnswerState & {
  ask: (request: ChatRequest) => void;
  stop: () => void;
};

const STOP_ACTION: AnswerAction = { type: 'stop' };

function now(): number {
  return performance.now();
}

export function useAnswerStream(): AnswerStream {
  const [state, dispatch] = useReducer(answerReducer, initialAnswerState);
  const controllerRef = useRef<AbortController | null>(null);
  const observeRef = useRef<ObserveStream | null>(null);

  const observe = useCallback((action: AnswerAction) => {
    const report = observeRef.current?.(action);
    if (report) sendVitals(report);
  }, []);

  const stop = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    observe(STOP_ACTION);
    dispatch(STOP_ACTION);
  }, [observe]);

  const ask = useCallback(
    (request: ChatRequest) => {
      controllerRef.current?.abort();
      observe(STOP_ACTION);
      const controller = new AbortController();
      controllerRef.current = controller;
      observeRef.current = createStreamMetrics(now);
      dispatch({ type: 'start' });
      void readAnswerStream(request, controller.signal, (action) => {
        observe(action);
        dispatch(action);
      });
    },
    [observe],
  );

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { ...state, ask, stop };
}
