import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetData = () => {
    if (window.confirm("Isso irá limpar os dados locais para tentar corrigir o erro. Tem certeza?")) {
        localStorage.clear();
        window.location.reload();
    }
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full text-center border border-gray-200">
            <div className="flex justify-center mb-4 text-amber-500">
                <AlertTriangle size={48} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Ops! Algo deu errado.</h1>
            <p className="text-gray-600 mb-6">
              Desculpe, encontramos um erro inesperado ao processar seus dados.
            </p>
            <div className="flex flex-col gap-3">
                <button
                onClick={this.handleReload}
                className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                <RefreshCcw size={18} className="mr-2" />
                Recarregar Aplicação
                </button>
                <button
                    onClick={this.handleResetData}
                    className="text-sm text-red-500 hover:text-red-700 underline mt-2"
                >
                    Limpar dados e reiniciar (Caso o erro persista)
                </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;