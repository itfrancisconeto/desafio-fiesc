import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  TextField
} from '@mui/material';

function useStyles() {
  return {
    dialogFields: {
      mt: 1
    },

    dialogActions: {
      px: 3,
      pb: 2
    },

    cancelButton: {
      mr: 1
    }
  };
}

export default function UserFormDialog({
  open,
  isCreate,
  isAdmin,
  form,
  updateForm,
  fieldErrors,
  onClose,
  onSave
}) {
  const styles = useStyles();

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isCreate ? 'Novo usuário' : 'Editar usuário'}
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={styles.dialogFields}>
          <TextField
            label="Nome *"
            value={form.name}
            onChange={(e) => updateForm({ name: e.target.value })}
            error={Boolean(fieldErrors.name)}
            helperText={fieldErrors.name}
            required
            fullWidth
          />

          <TextField
            label="E-mail *"
            type="email"
            value={form.email}
            onChange={(e) => updateForm({ email: e.target.value })}
            error={Boolean(fieldErrors.email)}
            helperText={fieldErrors.email}
            required
            fullWidth
          />

          <TextField
            label={isCreate ? 'Senha *' : 'Nova senha'}
            type="password"
            value={form.password}
            onChange={(e) => updateForm({ password: e.target.value })}
            error={Boolean(fieldErrors.password)}
            helperText={
              fieldErrors.password ||
              (!isCreate ? 'Preencha apenas se desejar alterar a senha.' : '')
            }
            required={isCreate}
            fullWidth
          />

          <TextField
            label={isCreate ? 'Confirme a Senha *' : 'Confirme a nova senha'}
            type="password"
            value={form.password_confirmation}
            onChange={(e) => updateForm({ password_confirmation: e.target.value })}
            error={Boolean(fieldErrors.password_confirmation)}
            helperText={fieldErrors.password_confirmation}
            required={isCreate}
            fullWidth
          />

          {isAdmin && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(form.is_admin)}
                  onChange={(e) => updateForm({ is_admin: e.target.checked })}
                />
              }
              label="Admin"
            />
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={styles.dialogActions}>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={styles.cancelButton}
        >
          Cancelar
        </Button>

        <Button variant="contained" onClick={onSave}>
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}