import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';

const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function useStyles() {
  return {
    dialogFields: {
      mt: 1
    },

    timeFields: {
      direction: { xs: 'column', sm: 'row' },
      spacing: 2
    },

    dialogActions: {
      px: 3,
      pb: 2
    },

    cancelButton: {
      mr: 1
    },

    helpText: {
      color: 'text.secondary'
    }
  };
}

export default function AvailabilityFormDialog({
  open,
  form,
  attendants,
  fieldErrors,
  updateForm,
  onClose,
  onSave
}) {
  const styles = useStyles();

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {form.id ? 'Editar disponibilidade' : 'Nova disponibilidade'}
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={styles.dialogFields}>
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

          <FormControl fullWidth required error={Boolean(fieldErrors.day_of_week)}>
            <InputLabel>Dia da Semana *</InputLabel>

            <Select
              label="Dia da Semana *"
              value={form.day_of_week}
              onChange={(e) => updateForm({ day_of_week: e.target.value })}
            >
              {days.map((day, index) => (
                <MenuItem key={day} value={index}>
                  {day}
                </MenuItem>
              ))}
            </Select>

            {fieldErrors.day_of_week && (
              <FormHelperText>{fieldErrors.day_of_week}</FormHelperText>
            )}
          </FormControl>

          <Stack
            direction={styles.timeFields.direction}
            spacing={styles.timeFields.spacing}
          >
            <TextField
              label="Hora Inicial *"
              type="time"
              value={form.start_time}
              onChange={(e) => updateForm({ start_time: e.target.value })}
              error={Boolean(fieldErrors.start_time)}
              helperText={fieldErrors.start_time}
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Hora Final *"
              type="time"
              value={form.end_time}
              onChange={(e) => updateForm({ end_time: e.target.value })}
              error={Boolean(fieldErrors.end_time)}
              helperText={fieldErrors.end_time}
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Stack>

          <FormControl error={Boolean(fieldErrors.active)}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(form.active)}
                  onChange={(e) => updateForm({ active: e.target.checked })}
                />
              }
              label="Ativo? *"
            />

            {fieldErrors.active && (
              <FormHelperText>{fieldErrors.active}</FormHelperText>
            )}
          </FormControl>

          <Typography variant="body2" sx={styles.helpText}>
            Os horários são gerados em blocos de 30 minutos.
          </Typography>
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