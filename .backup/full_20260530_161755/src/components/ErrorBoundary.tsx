"use client";

import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
            <div className="text-center p-8">
              <div className="text-4xl mb-4">{String.fromCodePoint(0x1F3D7)}</div>
              <h2 className="text-white text-lg font-semibold mb-2">小镇出了点问题</h2>
              <p className="text-white/50 text-sm mb-4">
                {this.state.error?.message ?? "未知错误"}
              </p>
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-4 py-2 rounded-lg bg-amber-500/80 hover:bg-amber-500 text-white text-sm transition-all"
              >
                重试
              </button>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
