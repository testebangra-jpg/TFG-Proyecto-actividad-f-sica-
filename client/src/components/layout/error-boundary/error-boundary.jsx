import { Component } from 'react';
import { Alert } from '@/components/ui/alert/alert';
import { Button } from '@/components/ui/button/button';
import './error-boundary.scss';

export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="error-boundary">
        <Alert variant="error">
          <strong>Ha ocurrido un error inesperado.</strong> Recarga la página; tus mediciones locales no se han perdido.
        </Alert>
        <Button onClick={() => window.location.reload()}>Recargar</Button>
      </div>
    );
  }
}
