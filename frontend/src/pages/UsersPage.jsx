import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip
} from '@mui/material';
import { useEffect, useState } from 'react';
import { usersApi } from '../api/resources.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFormValidation } from '../hooks/useFormValidation.js';
import UserFormDialog from '../components/forms/UserFormDialog.jsx';
import PageMessages from '../components/PageMessages.jsx';

const emptyForm = {
  id: null,
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  is_admin: false
};

function useStyles() {
  return {
    root: {},

    filtersPaper: {
      p: 2
    },

    filtersStack: {
      flexDirection: { xs: 'column', sm: 'row' },
      gap: 2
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
    }
  };
}

export default function UsersPage() {
  const styles = useStyles();

  const { validateUser, hasErrors } = useFormValidation();
  const { isAdmin, user: currentUser, setUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 0, perPage: 10, total: 0 });
  const [filters, setFilters] = useState({ name: '' });
  const [form, setForm] = useState(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function load(page = meta.page, perPage = meta.perPage) {
    try {
      const { data } = await usersApi.list({
        name: filters.name,
        page: page + 1,
        per_page: perPage
      });

      setUsers(data.data);
      setMeta({
        page,
        perPage,
        total: data.meta.total
      });
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  useEffect(() => {
    load(0);
  }, []);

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
    setForm(emptyForm);
    setFieldErrors({});
    setError('');
    setDialogOpen(true);
  }

  function openEdit(user) {
    setForm({
      ...emptyForm,
      ...user,
      is_admin: user.role === 'admin'
    });

    setFieldErrors({});
    setError('');
    setDialogOpen(true);
  }

  function validateUserForm() {
    const errors = validateUser(form);

    setFieldErrors(errors);

    return !hasErrors(errors);
  }

  async function saveUser() {
    setError('');
    setMessage('');
    setFieldErrors({});

    if (!validateUserForm()) {
      return;
    }

    try {
      if (form.id) {
        const payload = {
          name: form.name,
          email: form.email,
          is_admin: form.is_admin
        };

        if (form.password) {
          payload.password = form.password;
          payload.password_confirmation = form.password_confirmation;
        }

        const { data } = await usersApi.update(form.id, payload);

        if (currentUser.id === data.data.id) {
          setUser(data.data);
        }

        setMessage('Usuário atualizado com sucesso.');
      } else {
        await usersApi.create(form);
        setMessage('Usuário criado com sucesso.');
      }

      setDialogOpen(false);
      await load(0);
    } catch (err) {
      const backendErrors = err.response?.data?.errors || {};

      if (err.response?.status === 422 && Object.keys(backendErrors).length > 0) {
        const errors = {};

        if (backendErrors.name) {
          errors.name = 'Informe um nome válido.';
        }

        if (backendErrors.email) {
          errors.email = backendErrors.email.some((item) => {
            const message = String(item).toLowerCase();

            return (
              message.includes('already') ||
              message.includes('taken') ||
              message.includes('unique')
            );
          })
            ? 'Este e-mail já está cadastrado.'
            : 'Informe um e-mail válido.';
        }

        if (backendErrors.password) {
          errors.password = 'Informe uma nova senha válida, com no mínimo 8 caracteres e diferente da senha atual.';
        }

        if (backendErrors.password_confirmation) {
          errors.password_confirmation = 'As senhas não conferem.';
        }

        setFieldErrors(errors);
        return;
      }

      setError(err.friendlyMessage);
    }
  }

  async function removeUser() {
    if (!deleteTarget) return;

    try {
      await usersApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      setMessage('Usuário removido com sucesso.');
      await load(0);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  return (
    <Box sx={styles.root}>
      <PageHeader
        title="Usuários"
        subtitle="Listagem geral visível para administradores e atendentes."
        action={
          isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openCreate}
            >
              Novo usuário
            </Button>
          )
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
            <TextField
              label="Filtrar por nome, e-mail ou perfil"
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              fullWidth
            />

            <Button variant="outlined" onClick={() => load(0)}>
              Filtrar
            </Button>
          </Stack>
        </Paper>

        <TableContainer component={Paper} sx={styles.tableContainer}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>E-mail</TableCell>
                <TableCell>Perfil</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {users.map((item) => {
                const canEdit = isAdmin || currentUser?.id === item.id;

                return (
                  <TableRow key={item.id} hover>
                    <TableCell>{item.name}</TableCell>

                    <TableCell>{item.email}</TableCell>

                    <TableCell>
                      {item.role === 'admin' ? 'Administrador' : 'Atendente'}
                    </TableCell>

                    <TableCell align="right" sx={styles.actionsCell}>
                      {canEdit && (
                        <Tooltip title="Editar">
                          <IconButton onClick={() => openEdit(item)}>
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                      )}

                      {isAdmin && currentUser?.id !== item.id && (
                        <Tooltip title="Excluir">
                          <IconButton
                            color="error"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <TablePagination
            component="div"
            count={meta.total}
            page={meta.page}
            rowsPerPage={meta.perPage}
            rowsPerPageOptions={[5, 10, 25]}
            onPageChange={(_, page) => load(page)}
            onRowsPerPageChange={(event) => load(0, parseInt(event.target.value, 10))}
          />
        </TableContainer>
      </Stack>

      <UserFormDialog
        open={dialogOpen}
        isCreate={!form.id}
        isAdmin={isAdmin}
        form={form}
        updateForm={updateForm}
        fieldErrors={fieldErrors}
        styles={styles}
        onClose={() => setDialogOpen(false)}
        onSave={saveUser}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir usuário"
        message={`Confirma a exclusão de ${deleteTarget?.name}?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={removeUser}
      />
    </Box>
  );
}