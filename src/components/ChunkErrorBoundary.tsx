import { Component, ReactNode } from "react";
import { isChunkLoadError, recoverFromChunkLoadError } from "@/lib/chunkRecovery";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ChunkErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    if (isChunkLoadError(error)) {
      void recoverFromChunkLoadError(error);
    } else {
      console.error("App error boundary:", error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#0F0F10] px-6 text-center">
          <div className="max-w-sm">
            <h1 className="text-xl font-semibold text-[#F5F5F7] mb-2">Något gick fel</h1>
            <p className="text-sm text-[#A1A1A6] mb-6">Sidan kunde inte laddas. Försök igen.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-11 px-5 rounded-full bg-[#F5F5F7] text-[#0F0F10] font-semibold"
            >
              Ladda om
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ChunkErrorBoundary;
