import { Box, Typography } from '@mui/material';

function useStyles() {
  return {
    root: {
      display: 'flex',
      gap: 2,
      flexDirection: { xs: 'column', sm: 'row' },
      alignItems: { xs: 'stretch', sm: 'center' },
      justifyContent: 'space-between',
      mb: 3
    },

    title: {
      fontWeight: 700
    },

    subtitle: {
      color: 'text.secondary'
    },

    action: {
      display: 'flex',
      justifyContent: { xs: 'stretch', sm: 'flex-end' },

      '& > *': {
        width: { xs: '100%', sm: 'auto' }
      }
    }
  };
}

export default function PageHeader({ title, subtitle, action }) {
  const styles = useStyles();

  return (
    <Box sx={styles.root}>
      <Box>
        <Typography variant="h4" sx={styles.title}>
          {title}
        </Typography>

        {subtitle && (
          <Typography sx={styles.subtitle}>
            {subtitle}
          </Typography>
        )}
      </Box>

      {action && (
        <Box sx={styles.action}>
          {action}
        </Box>
      )}
    </Box>
  );
}