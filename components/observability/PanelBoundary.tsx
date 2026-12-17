'use client';

import { Component, type ReactNode } from 'react';

import { reportClientError } from '@/lib/observability/send-report';

import { ErrorFallback } from './ErrorFallback';

type PanelBoundaryProps = {
  name: string;
  children: ReactNode;
};

type PanelBoundaryState = {
  failed: boolean;
};

export class PanelBoundary extends Component<PanelBoundaryProps, PanelBoundaryState> {
  state: PanelBoundaryState = { failed: false };

  static getDerivedStateFromError(): PanelBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error): void {
    reportClientError(this.props.name, error);
  }

  retry = (): void => {
    this.setState({ failed: false });
  };

  render(): ReactNode {
    if (this.state.failed) {
      return <ErrorFallback title={`${this.props.name} could not be shown`} onRetry={this.retry} />;
    }
    return this.props.children;
  }
}
