import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useFormValidation } from '../hooks/useFormValidation.js';
import PageMessages from '../components/PageMessages.jsx';

const initialForm = {
  email: 'admin@fiesc.local',
  password: 'password123'
};

function useStyles() {
  return {
    root: {
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      bgcolor: 'grey.100',
      p: 2
    },

    cardContent: {
      p: 4
    },

    header: {
      mb: 3
    },

    avatar: {
      bgcolor: 'primary.main'
    },

    title: {
      fontWeight: 700
    },

    subtitle: {
      color: 'text.secondary',
      textAlign: 'center'
    },

    alert: {
      mb: 2
    },

    submitButton: {
      mt: 1
    }
  };
}

export default function LoginPage() {
  const styles = useStyles();

  const { login } = useAuth();
  const navigate = useNavigate();
  const { validateLogin, hasErrors } = useFormValidation();

  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

    setError('');
  }

  function validateForm() {
    const errors = validateLogin(form);

    setFieldErrors(errors);

    return !hasErrors(errors);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setFieldErrors({});

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await login(form.email, form.password);
      navigate('/appointments');
    } catch (err) {
      setError(err.friendlyMessage || 'Não foi possível entrar no sistema.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={styles.root}>
      <Container maxWidth="xs">
        <Card elevation={4}>
          <CardContent sx={styles.cardContent}>
            <Stack spacing={2} alignItems="center" sx={styles.header}>
              <Avatar sx={styles.avatar}>
                <LockOutlinedIcon />
              </Avatar>

              <Typography variant="h5" sx={styles.title}>
                FIESC Agenda
              </Typography>

              <Typography variant="body2" sx={styles.subtitle}>
                Entre para gerenciar usuários, disponibilidades e agendamentos.
              </Typography>
            </Stack>

            <Box sx={styles.alert}>
              <PageMessages error={error} />
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="E-mail *"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateForm({ email: e.target.value })}
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email}
                  fullWidth
                  required
                />

                <TextField
                  label="Senha *"
                  type="password"
                  value={form.password}
                  onChange={(e) => updateForm({ password: e.target.value })}
                  error={Boolean(fieldErrors.password)}
                  helperText={fieldErrors.password}
                  fullWidth
                  required
                />

                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  size="large"
                  sx={styles.submitButton}
                >
                  {loading ? 'Entrando...' : 'Entrar'}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}