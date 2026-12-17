'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { ChatRequest } from '@/lib/schemas/chat';

import { answerReducer, initialAnswerState, type AnswerState } from './answer-reducer';
import { readAnswerStream } from './read-answer-stream';

export type AnswerStream = AnswerState & {
  ask: (request: ChatRequest) => void;
  stop: () => void;
};

export function useAnswerStream(): AnswerStream {
  const [state, dispatch] = useReducer(answerReducer, initialAnswerState);
  const controllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    dispatch({ type: 'stop' });
  }, []);

  const ask = useCallback((request: ChatRequest) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    dispatch({ type: 'start' });
    void readAnswerStream(request, controller.signal, dispatch);
  }, []);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { ...state, ask, stop };
}
