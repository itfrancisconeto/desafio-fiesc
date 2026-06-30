import AddIcon from '@mui/icons-material/Add';
import CancelIcon from '@mui/icons-material/Cancel';
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField
} from '@mui/material';
import { useEffect, useState } from 'react';
import { agendaApi } from '../api/resources.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFormValidation } from '../hooks/useFormValidation.js';
import { getTodayDateString } from '../utils/validators.js';
import AppointmentFormDialog from '../components/forms/AppointmentFormDialog.jsx';
import PageMessages from '../components/PageMessages.jsx';

function useStyles() {
  return {
    root: {},

    filtersPaper: {
      p: 2
    },

    filtersStack: {
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      gap: 2,
      alignItems: { md: 'center' },
      flexWrap: 'wrap'
    },

    tableContainer: {
      overflowX: 'auto'
    },

    actionsCell: {
      whiteSpace: 'nowrap'
    },

    dialogFields: {
      mt: 1
    },

    dialogActions: {
      px: 3,
      pb: 2
    },

    cancelButton: {
      mr: 1
    },

    filterField: {
      minWidth: { xs: '100%', md: 160 },
      flex: 1
    },

    filterActions: {
      display: 'flex',
      gap: 1,
      width: { xs: '100%', md: 'auto' }
    },

    filterButton: {
      width: { xs: '100%', md: 'auto' }
    }
  };
}

const today = getTodayDateString();

const emptyForm = {
  attendant_id: '',
  date: today,
  time: '',
  client_name: '',
  client_email: '',
  notes: ''
};

const emptyFilters = {
  date: '',
  client_name: '',
  attendant_id: '',
  time: '',
  status: ''
};

const statusLabels = {
  scheduled: 'Agendado',
  cancelled: 'Cancelado'
};

function getStatusLabel(status) {
  return statusLabels[status] || status;
}

export default function AppointmentsPage() {
  const styles = useStyles();

  const { user, isAdmin } = useAuth();
  const { validateAppointment, hasErrors } = useFormValidation();

  const [attendants, setAttendants] = useState([]);
  const [items, setItems] = useState([]);
  const [slots, setSlots] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [meta, setMeta] = useState({ page: 0, perPage: 10, total: 0 });
  const [form, setForm] = useState(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const dateOptions = [...new Set(items.map((item) => item.date).filter(Boolean))]
    .sort();

  const timeOptions = [...new Set(items.map((item) => item.time).filter(Boolean))]
    .sort();

  const statusOptions = [...new Set(items.map((item) => item.status).filter(Boolean))]
    .sort((a, b) => getStatusLabel(a).localeCompare(getStatusLabel(b)));

  async function load(page = meta.page, perPage = meta.perPage, nextFilters = filters) {
    try {
      const requestFilters = Object.fromEntries(
        Object.entries({
          ...nextFilters,
          page: page + 1,
          per_page: perPage
        }).filter(([, value]) => value !== '')
      );

      if (!isAdmin && user?.id) {
        requestFilters.attendant_id = user.id;
      }

      const [attendantsResponse, appointmentsResponse] = await Promise.all([
        agendaApi.attendants(),
        agendaApi.appointments(requestFilters)
      ]);

      const availableAttendants = isAdmin
        ? attendantsResponse.data.data
        : attendantsResponse.data.data.filter((attendant) => attendant.id === user.id);

      setAttendants(availableAttendants);
      setItems(appointmentsResponse.data.data);
      setMeta({
        page,
        perPage,
        total: appointmentsResponse.data.meta.total
      });
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  async function loadSlots(nextForm = form) {
    if (!nextForm.attendant_id || !nextForm.date) {
      setSlots([]);
      return;
    }

    if (nextForm.date < today) {
      setSlots([]);
      return;
    }

    try {
      const { data } = await agendaApi.slots({
        attendant_id: nextForm.attendant_id,
        date: nextForm.date
      });

      setSlots(data.data);
    } catch (err) {
      setSlots([]);
      setError(err.friendlyMessage);
    }
  }

  useEffect(() => {
    load(0);
  }, []);

  function openCreate() {
    const nextForm = {
      ...emptyForm,
      attendant_id: isAdmin ? attendants[0]?.id || '' : user.id
    };

    setForm(nextForm);
    setFieldErrors({});
    setError('');
    setDialogOpen(true);
    loadSlots(nextForm);
  }

  function updateForm(patch) {
    const nextForm = {
      ...form,
      ...patch,
      time: patch.time ?? form.time
    };

    if ('attendant_id' in patch || 'date' in patch) {
      nextForm.time = '';
    }

    setForm(nextForm);

    setFieldErrors((current) => {
      const next = { ...current };

      Object.keys(patch).forEach((key) => {
        delete next[key];
      });

      if ('attendant_id' in patch || 'date' in patch) {
        delete next.time;
      }

      return next;
    });

    if ('attendant_id' in patch || 'date' in patch) {
      loadSlots(nextForm);
    }
  }

  function validateAppointmentForm() {
    const errors = validateAppointment(form, today);

    setFieldErrors(errors);

    return !hasErrors(errors);
  }

  async function saveAppointment() {
    setError('');
    setFieldErrors({});

    if (!validateAppointmentForm()) {
      return;
    }

    try {
      await agendaApi.createAppointment({
        ...form,
        attendant_id: Number(form.attendant_id)
      });

      setDialogOpen(false);
      setMessage('Agendamento criado com sucesso.');
      await load(0);
    } catch (err) {
      const backendErrors = err.response?.data?.errors || {};

      if (err.response?.status === 422 && Object.keys(backendErrors).length > 0) {
        const errors = {};

        if (backendErrors.attendant_id) {
          errors.attendant_id = 'Selecione um atendente válido.';
        }

        if (backendErrors.date) {
          errors.date = 'A data do agendamento não pode ser anterior ao dia atual.';
        }

        if (backendErrors.time) {
          errors.time = 'Selecione um horário válido.';
        }

        if (backendErrors.client_name) {
          errors.client_name = 'Informe o nome do cliente.';
        }

        if (backendErrors.client_email) {
          errors.client_email = 'Informe um e-mail válido.';
        }

        if (backendErrors.notes) {
          errors.notes = 'Revise o campo de observações.';
        }

        setFieldErrors(errors);
        return;
      }

      setError(err.friendlyMessage);
    }
  }

  async function cancelAppointment() {
    if (!cancelTarget) return;

    try {
      await agendaApi.cancelAppointment(cancelTarget.id);
      setCancelTarget(null);
      setMessage('Agendamento cancelado com sucesso.');
      await load(0);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  function updateFilters(patch) {
    setFilters((current) => ({
      ...current,
      ...patch
    }));
  }

  function clearFilters() {
    setFilters(emptyFilters);
    load(0, meta.perPage, emptyFilters);
  }

  return (
    <Box sx={styles.root}>
      <PageHeader
        title="Agendamentos"
        subtitle="Controle de reservas e consulta de horários disponíveis."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreate}
          >
            Novo agendamento
          </Button>
        }
      />

      <Stack spacing={2}>
        <PageMessages
          message={message}
          error={error}
          onCloseMessage={() => setMessage('')}
          onCloseError={() => setError('')}
        />

        <Paper sx={styles.filtersPaper}>
          <Stack sx={styles.filtersStack}>
            <FormControl sx={styles.filterField} fullWidth>
              <InputLabel shrink>Data</InputLabel>
              <Select
                label="Data"
                value={filters.date}
                displayEmpty
                renderValue={(selected) => selected || 'Todas'}
                onChange={(e) => updateFilters({ date: e.target.value })}
              >
                <MenuItem value="">Todas</MenuItem>

                {dateOptions.map((date) => (
                  <MenuItem key={date} value={date}>
                    {date}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              sx={styles.filterField}
              label="Cliente"
              value={filters.client_name}
              onChange={(e) => updateFilters({ client_name: e.target.value })}
              fullWidth
            />

            <FormControl sx={styles.filterField} fullWidth>
              <InputLabel shrink>Atendente</InputLabel>
              <Select
                label="Atendente"
                value={!isAdmin ? String(user?.id || '') : filters.attendant_id}
                displayEmpty
                disabled={!isAdmin}
                renderValue={(selected) => {
                  if (selected === '') return 'Todos';

                  const attendant = attendants.find(
                    (item) => String(item.id) === String(selected)
                  );

                  return attendant?.name || 'Atendente';
                }}
                onChange={(e) => updateFilters({ attendant_id: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>

                {attendants.map((attendant) => (
                  <MenuItem key={attendant.id} value={String(attendant.id)}>
                    {attendant.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={styles.filterField} fullWidth>
              <InputLabel shrink>Horário</InputLabel>
              <Select
                label="Horário"
                value={filters.time}
                displayEmpty
                renderValue={(selected) => selected || 'Todos'}
                onChange={(e) => updateFilters({ time: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>

                {timeOptions.map((time) => (
                  <MenuItem key={time} value={time}>
                    {time}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={styles.filterField} fullWidth>
              <InputLabel shrink>Status</InputLabel>
              <Select
                label="Status"
                value={filters.status}
                displayEmpty
                renderValue={(selected) => {
                  if (selected === '') return 'Todos';

                  return getStatusLabel(selected);
                }}
                onChange={(e) => updateFilters({ status: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>

                {statusOptions.map((status) => (
                  <MenuItem key={status} value={status}>
                    {getStatusLabel(status)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box sx={styles.filterActions}>
              <Button
                variant="outlined"
                onClick={() => load(0, meta.perPage, filters)}
                sx={styles.filterButton}
              >
                Filtrar
              </Button>

              <Button
                variant="text"
                onClick={clearFilters}
                sx={styles.filterButton}
              >
                Limpar
              </Button>
            </Box>
          </Stack>
        </Paper>

        <TableContainer component={Paper} sx={styles.tableContainer}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Cliente</TableCell>
                <TableCell>Atendente</TableCell>
                <TableCell>Data</TableCell>
                <TableCell>Horário</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.client_name}</TableCell>
                  <TableCell>{item.attendant?.name}</TableCell>
                  <TableCell>{item.date}</TableCell>
                  <TableCell>{item.time}</TableCell>
                  <TableCell>
                  <Chip
                    size="small"
                    label={getStatusLabel(item.status)}
                    color={item.status === 'scheduled' ? 'success' : 'default'}
                  />
                  </TableCell>
                  <TableCell align="right" sx={styles.actionsCell}>
                    {item.status === 'scheduled' && (
                      <Button
                        variant="text"
                        color="error"
                        startIcon={<CancelIcon />}
                        onClick={() => setCancelTarget(item)}
                      >
                        Cancelar
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <TablePagination
            component="div"
            count={meta.total}
            page={meta.page}
            rowsPerPage={meta.perPage}
            rowsPerPageOptions={[5, 10, 25]}
            onPageChange={(_, page) => load(page, meta.perPage, filters)}
            onRowsPerPageChange={(event) => load(0, parseInt(event.target.value, 10), filters)}
          />
        </TableContainer>
      </Stack>

      <AppointmentFormDialog
        open={dialogOpen}
        form={form}
        fieldErrors={fieldErrors}
        attendants={attendants}
        slots={slots}
        isAdmin={isAdmin}
        user={user}
        today={today}
        updateForm={updateForm}
        onClose={() => setDialogOpen(false)}
        onSave={saveAppointment}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancelar agendamento"
        message={`Confirma o cancelamento do agendamento de ${cancelTarget?.client_name}?`}
        onCancel={() => setCancelTarget(null)}
        onConfirm={cancelAppointment}
      />
    </Box>
  );
}