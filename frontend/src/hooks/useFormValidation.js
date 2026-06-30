import {
  hasMinLength,
  isDateBefore,
  isEndTimeAfterStartTime,
  isRequired,
  isSameValue,
  isValidEmail
} from '../utils/validators.js';

export function useFormValidation() {
  function validateLogin(form) {
    const errors = {};

    if (!isRequired(form.email)) {
      errors.email = 'Informe o e-mail.';
    } else if (!isValidEmail(form.email)) {
      errors.email = 'Informe um e-mail válido.';
    }

    if (!isRequired(form.password)) {
      errors.password = 'Informe a senha.';
    }

    return errors;
  }

  function validateUser(form) {
    const errors = {};

    if (!isRequired(form.name)) {
      errors.name = 'Informe o nome.';
    }

    if (!isRequired(form.email)) {
      errors.email = 'Informe o e-mail.';
    } else if (!isValidEmail(form.email)) {
      errors.email = 'Informe um e-mail válido.';
    }

    if (!form.id) {
      if (!isRequired(form.password)) {
        errors.password = 'Informe a senha.';
      } else if (!hasMinLength(form.password, 8)) {
        errors.password = 'A senha deve ter no mínimo 8 caracteres.';
      }

      if (!isRequired(form.password_confirmation)) {
        errors.password_confirmation = 'Confirme a senha.';
      } else if (!isSameValue(form.password, form.password_confirmation)) {
        errors.password_confirmation = 'As senhas não conferem.';
      }
    }

    if (form.id && (form.password || form.password_confirmation)) {
      if (!hasMinLength(form.password, 8)) {
        errors.password = 'A nova senha deve ter no mínimo 8 caracteres.';
      }

      if (!isRequired(form.password_confirmation)) {
        errors.password_confirmation = 'Confirme a nova senha.';
      } else if (!isSameValue(form.password, form.password_confirmation)) {
        errors.password_confirmation = 'As senhas não conferem.';
      }
    }

    return errors;
  }

  function validateAppointment(form, today) {
    const errors = {};

    if (!isRequired(form.attendant_id)) {
      errors.attendant_id = 'Selecione um atendente.';
    }

    if (!isRequired(form.date)) {
      errors.date = 'Informe a data.';
    } else if (isDateBefore(form.date, today)) {
      errors.date = 'A data do agendamento não pode ser anterior ao dia atual.';
    }

    if (!isRequired(form.time)) {
      errors.time = 'Selecione um horário disponível.';
    }

    if (!isRequired(form.client_name)) {
      errors.client_name = 'Informe o nome do cliente.';
    }

    if (form.client_email && !isValidEmail(form.client_email)) {
      errors.client_email = 'Informe um e-mail válido.';
    }

    return errors;
  }

  function validateAvailability(form) {
    const errors = {};

    if (!isRequired(form.attendant_id)) {
      errors.attendant_id = 'Selecione um atendente.';
    }

    if (form.day_of_week === '' || form.day_of_week === null || form.day_of_week === undefined) {
      errors.day_of_week = 'Selecione o dia da semana.';
    }

    if (!isRequired(form.start_time)) {
      errors.start_time = 'Informe a hora inicial.';
    }

    if (!isRequired(form.end_time)) {
      errors.end_time = 'Informe a hora final.';
    }

    if (
      isRequired(form.start_time) &&
      isRequired(form.end_time) &&
      !isEndTimeAfterStartTime(form.start_time, form.end_time)
    ) {
      errors.end_time = 'A hora final deve ser maior que a hora inicial.';
    }

    return errors;
  }

  function hasErrors(errors) {
    return Object.keys(errors).length > 0;
  }

  return {
    validateLogin,
    validateUser,
    validateAppointment,
    validateAvailability,
    hasErrors
  };
}