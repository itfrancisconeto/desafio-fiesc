import { Alert } from '@mui/material';

export default function PageMessages({
  message,
  error,
  info,
  warning,
  onCloseMessage,
  onCloseError,
  onCloseInfo,
  onCloseWarning
}) {
  return (
    <>
      {info && (
        <Alert severity="info" onClose={onCloseInfo}>
          {info}
        </Alert>
      )}

      {warning && (
        <Alert severity="warning" onClose={onCloseWarning}>
          {warning}
        </Alert>
      )}

      {message && (
        <Alert severity="success" onClose={onCloseMessage}>
          {message}
        </Alert>
      )}

      {error && (
        <Alert severity="error" onClose={onCloseError}>
          {error}
        </Alert>
      )}
    </>
  );
}