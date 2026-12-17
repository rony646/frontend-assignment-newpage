'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import { answerReducer, initialAnswerState, type AnswerState } from './answer-reducer';
import { readAnswerStream } from './read-answer-stream';

export type AnswerStream = AnswerState & {
  ask: (question: string) => void;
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

  const ask = useCallback((question: string) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    dispatch({ type: 'start' });
    void readAnswerStream(question, controller.signal, dispatch);
  }, []);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { ...state, ask, stop };
}
