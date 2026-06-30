import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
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

export default function AppointmentFormDialog({
  open,
  form,
  fieldErrors,
  attendants,
  slots,
  isAdmin,
  user,
  today,
  updateForm,
  onClose,
  onSave
}) {
  const styles = useStyles();

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Novo agendamento</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={styles.dialogFields}>
          {isAdmin ? (
            <FormControl fullWidth required error={Boolean(fieldErrors.attendant_id)}>
              <InputLabel>Atendente *</InputLabel>

              <Select
                label="Atendente *"
                value={form.attendant_id}
                onChange={(e) => updateForm({ attendant_id: e.target.value })}
              >
                {attendants.map((attendant) => (
                  <MenuItem key={attendant.id} value={attendant.id}>
                    {attendant.name}
                  </MenuItem>
                ))}
              </Select>

              {fieldErrors.attendant_id && (
                <FormHelperText>{fieldErrors.attendant_id}</FormHelperText>
              )}
            </FormControl>
          ) : (
            <TextField
              label="Atendente *"
              value={user?.name || ''}
              error={Boolean(fieldErrors.attendant_id)}
              helperText={fieldErrors.attendant_id}
              fullWidth
              disabled
            />
          )}

          <TextField
            label="Data *"
            type="date"
            value={form.date}
            onChange={(e) => updateForm({ date: e.target.value })}
            error={Boolean(fieldErrors.date)}
            helperText={fieldErrors.date}
            required
            fullWidth
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: today }}
          />

          <FormControl fullWidth required error={Boolean(fieldErrors.time)}>
            <InputLabel>Horário disponível *</InputLabel>

            <Select
              label="Horário disponível *"
              value={form.time}
              onChange={(e) => updateForm({ time: e.target.value })}
            >
              {slots.map((slot) => (
                <MenuItem key={slot} value={slot}>
                  {slot}
                </MenuItem>
              ))}
            </Select>

            {fieldErrors.time && (
              <FormHelperText>{fieldErrors.time}</FormHelperText>
            )}
          </FormControl>

          <TextField
            label="Nome do cliente *"
            value={form.client_name}
            onChange={(e) => updateForm({ client_name: e.target.value })}
            error={Boolean(fieldErrors.client_name)}
            helperText={fieldErrors.client_name}
            required
            fullWidth
          />

          <TextField
            label="E-mail do cliente"
            type="email"
            value={form.client_email}
            onChange={(e) => updateForm({ client_email: e.target.value })}
            error={Boolean(fieldErrors.client_email)}
            helperText={fieldErrors.client_email}
            fullWidth
          />

          <TextField
            label="Observações"
            value={form.notes}
            onChange={(e) => updateForm({ notes: e.target.value })}
            error={Boolean(fieldErrors.notes)}
            helperText={fieldErrors.notes}
            fullWidth
            multiline
            rows={3}
          />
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