import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material';

function useStyles() {
  return {
    dialog: {
      '& .MuiDialog-paper': {
        borderRadius: 2
      }
    },

    content: {
      pt: 1
    },

    actions: {
      px: 3,
      pb: 2
    }
  };
}

export default function ConfirmDialog({ open, title, message, onCancel, onConfirm }) {
  const styles = useStyles();

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      fullWidth
      maxWidth="xs"
      sx={styles.dialog}
    >
      <DialogTitle>{title}</DialogTitle>

      <DialogContent sx={styles.content}>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>

      <DialogActions sx={styles.actions}>
        <Button variant="outlined" onClick={onCancel}>
          Cancelar
        </Button>

        <Button color="error" variant="contained" onClick={onConfirm}>
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
  );
}