import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Box,
  Button,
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
  TableRow,
  TextField
} from '@mui/material';
import { useEffect, useState } from 'react';
import { agendaApi } from '../api/resources.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFormValidation } from '../hooks/useFormValidation.js';
import AvailabilityFormDialog from '../components/forms/AvailabilityFormDialog.jsx';
import PageMessages from '../components/PageMessages.jsx';

const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const emptyForm = {
  id: null,
  attendant_id: '',
  day_of_week: 1,
  start_time: '08:00',
  end_time: '12:00',
  active: true
};

const emptyFilters = {
  attendant_id: '',
  day_of_week: '',
  start_time: '',
  end_time: '',
  active: ''
};

const activeLabels = {
  1: 'Ativo',
  0: 'Inativo'
};

function getActiveLabel(active) {
  return activeLabels[String(Number(Boolean(active)))] || 'Status';
}

function useStyles() {
  return {
    root: {},

    tableContainer: {
      overflowX: 'auto'
    },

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
    },

    rowActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 1
    },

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
    },
    
  };
}

export default function AvailabilityPage() {
  const styles = useStyles();

  const { isAdmin, user } = useAuth();
  const { validateAvailability, hasErrors } = useFormValidation();

  const [attendants, setAttendants] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [filters, setFilters] = useState(emptyFilters);

  const startTimeOptions = [...new Set(items.map((item) => item.start_time).filter(Boolean))]
  .sort();

  const endTimeOptions = [...new Set(items.map((item) => item.end_time).filter(Boolean))]
    .sort();

  const activeOptions = [
    ...new Set(
      items.map((item) => String(Number(Boolean(item.active))))
    )
  ].sort((a, b) => activeLabels[a].localeCompare(activeLabels[b]));

  async function load(nextFilters = filters) {
    try {
      const requestFilters = Object.fromEntries(
        Object.entries({
          ...nextFilters,
          per_page: 100
        }).filter(([, value]) => value !== '')
      );

      if (!isAdmin && user?.id) {
        requestFilters.attendant_id = user.id;
      }

      const [attendantsResponse, availabilitiesResponse] = await Promise.all([
        agendaApi.attendants(),
        agendaApi.availabilities(requestFilters)
      ]);

      const availableAttendants = isAdmin
        ? attendantsResponse.data.data
        : attendantsResponse.data.data.filter((attendant) => attendant.id === user?.id);

      setAttendants(availableAttendants);
      setItems(availabilitiesResponse.data.data);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function updateFilters(patch) {
    setFilters((current) => ({
      ...current,
      ...patch
    }));
  }

  function clearFilters() {
    setFilters(emptyFilters);
    load(emptyFilters);
  }

  function updateForm(patch) {
    setForm((current) => ({
      ...current,
      ...patch
    }));

    setFieldErrors((current) => {
      const next = { ...current };

      Object.keys(patch).forEach((key) => {
        delete next[key];
      });

      return next;
    });
  }

  function openCreate() {
    setForm({
      ...emptyForm,
      attendant_id: attendants[0]?.id || ''
    });

    setFieldErrors({});
    setError('');
    setDialogOpen(true);
  }

  function openEdit(item) {
    setForm({
      ...item
    });

    setFieldErrors({});
    setError('');
    setDialogOpen(true);
  }

  function validateAvailabilityForm() {
    const errors = validateAvailability(form);

    setFieldErrors(errors);

    return !hasErrors(errors);
  }

  async function saveAvailability() {
    setError('');
    setFieldErrors({});

    if (!validateAvailabilityForm()) {
      return;
    }

    try {
      const payload = {
        ...form,
        attendant_id: Number(form.attendant_id),
        day_of_week: Number(form.day_of_week)
      };

      if (form.id) {
        await agendaApi.updateAvailability(form.id, payload);
      } else {
        await agendaApi.createAvailability(payload);
      }

      setDialogOpen(false);
      setMessage('Disponibilidade salva com sucesso.');
      await load();
    } catch (err) {
      const backendErrors = err.response?.data?.errors || {};

      if (err.response?.status === 422 && Object.keys(backendErrors).length > 0) {
        const errors = {};

        if (backendErrors.attendant_id) {
          errors.attendant_id = 'Selecione um atendente válido.';
        }

        if (backendErrors.day_of_week) {
          errors.day_of_week = 'Selecione um dia da semana válido.';
        }

        if (backendErrors.start_time) {
          errors.start_time = 'Informe uma hora inicial válida.';
        }

        if (backendErrors.end_time) {
          errors.end_time = 'A hora final deve ser maior que a hora inicial.';
        }

        if (backendErrors.active) {
          errors.active = 'Informe se a disponibilidade está ativa.';
        }

        setFieldErrors(errors);
        return;
      }

      setError(err.friendlyMessage);
    }
  }

  async function removeAvailability() {
    if (!deleteTarget) return;

    try {
      await agendaApi.removeAvailability(deleteTarget.id);
      setDeleteTarget(null);
      setMessage('Disponibilidade removida com sucesso.');
      await load();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  return (
    <Box sx={styles.root}>
      <PageHeader
        title="Disponibilidades"
        subtitle="Janelas de atendimento por atendente e dia da semana."
        action={
          isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openCreate}
            >
              Nova disponibilidade
            </Button>
          )
        }
      />

      <Stack spacing={2}>
        <PageMessages
          info={
            !isAdmin
              ? 'Atendentes podem consultar suas disponibilidades. Alterações são restritas ao administrador.'
              : ''
          }
          message={message}
          error={error}
          onCloseMessage={() => setMessage('')}
          onCloseError={() => setError('')}
        />

        <Paper sx={styles.filtersPaper}>
          <Stack sx={styles.filtersStack}>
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
              <InputLabel shrink>Dia</InputLabel>
              <Select
                label="Dia"
                value={filters.day_of_week}
                displayEmpty
                renderValue={(selected) => {
                  if (selected === '') return 'Todos';

                  return days[Number(selected)] || 'Dia';
                }}
                onChange={(e) => updateFilters({ day_of_week: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>

                {days.map((day, index) => (
                  <MenuItem key={day} value={String(index)}>
                    {day}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={styles.filterField} fullWidth>
              <InputLabel shrink>Início</InputLabel>
              <Select
                label="Início"
                value={filters.start_time}
                displayEmpty
                renderValue={(selected) => selected || 'Todos'}
                onChange={(e) => updateFilters({ start_time: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>

                {startTimeOptions.map((time) => (
                  <MenuItem key={time} value={time}>
                    {time}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={styles.filterField} fullWidth>
              <InputLabel shrink>Fim</InputLabel>
              <Select
                label="Fim"
                value={filters.end_time}
                displayEmpty
                renderValue={(selected) => selected || 'Todos'}
                onChange={(e) => updateFilters({ end_time: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>

                {endTimeOptions.map((time) => (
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
                value={filters.active}
                displayEmpty
                renderValue={(selected) => {
                  if (selected === '') return 'Todos';

                  return activeLabels[selected] || selected;
                }}
                onChange={(e) => updateFilters({ active: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>

                {activeOptions.map((active) => (
                  <MenuItem key={active} value={active}>
                    {activeLabels[active]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box sx={styles.filterActions}>
              <Button
                variant="outlined"
                onClick={() => load(filters)}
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
                <TableCell>Atendente</TableCell>
                <TableCell>Dia</TableCell>
                <TableCell>Início</TableCell>
                <TableCell>Fim</TableCell>
                <TableCell>Status</TableCell>
                {isAdmin && <TableCell align="right">Ações</TableCell>}
              </TableRow>
            </TableHead>

            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.attendant?.name}</TableCell>
                  <TableCell>{days[item.day_of_week]}</TableCell>
                  <TableCell>{item.start_time}</TableCell>
                  <TableCell>{item.end_time}</TableCell>
                  <TableCell>{getActiveLabel(item.active)}</TableCell>

                  {isAdmin && (
                    <TableCell align="right">
                      <Box sx={styles.rowActions}>
                        <Button
                          variant="text"
                          startIcon={<EditIcon />}
                          onClick={() => openEdit(item)}
                        >
                          Editar
                        </Button>

                        <Button
                          variant="text"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => setDeleteTarget(item)}
                        >
                          Excluir
                        </Button>
                      </Box>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>

      <AvailabilityFormDialog
        open={dialogOpen}
        form={form}
        attendants={attendants}
        fieldErrors={fieldErrors}
        updateForm={updateForm}
        onClose={() => setDialogOpen(false)}
        onSave={saveAvailability}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir disponibilidade"
        message="Confirma a exclusão desta janela de disponibilidade?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={removeAvailability}
      />
    </Box>
  );
}