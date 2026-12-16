import { Component, type ErrorInfo, type ReactNode } from "react";

import CrashMessage from "./CrashMessage";

interface Props {
  children: ReactNode;
}

interface State {
  error: unknown;
  hasError: boolean;
}

/**
 * Pengaman terakhir untuk error di luar halaman, misalnya di provider. Error di dalam
 * halaman ditangani lebih dulu oleh `ErrorPage`.
 */
export default class AppErrorBoundary extends Component<Props, State> {
  public override state: State = { error: null, hasError: false };

  public static getDerivedStateFromError(error: unknown): State {
    return { error, hasError: true };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo) {
    // Tempat mengirim laporan ke layanan seperti Sentry.
    console.error(error, info.componentStack);
  }

  public override render() {
    return this.state.hasError ? <CrashMessage error={this.state.error} /> : this.props.children;
  }
}
