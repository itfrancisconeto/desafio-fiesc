import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import PeopleIcon from '@mui/icons-material/People';
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery
} from '@mui/material';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const drawerWidth = 260;

const navItems = [
  { label: 'Agendamentos', path: '/appointments', icon: <CalendarMonthIcon /> },
  { label: 'Usuários', path: '/users', icon: <PeopleIcon /> },
  { label: 'Disponibilidades', path: '/availabilities', icon: <EventAvailableIcon /> }
];

function useStyles() {
  return {
    root: {
      display: 'flex',
      minHeight: '100vh',
      bgcolor: 'grey.50'
    },

    appBar: {
      zIndex: 1300
    },

    menuButton: {
      mr: 1
    },

    title: {
      flexGrow: 1
    },

    userInfo: {
      mr: 2,
      display: { xs: 'none', sm: 'block' }
    },

    userRole: {
      ml: 0.5,
      color: 'yellow'
    },

    logoutButton: {
      backgroundColor: '#424242',
      '&:hover': {
        backgroundColor: '#333'
      }
    },

    drawerContainer: {
      width: drawerWidth
    },

    mobileDrawerSpacer: {
      display: { xs: 'block', md: 'none' }
    },

    drawerTitleContainer: {
      px: 2,
      py: 2,
      textAlign: 'center'
    },

    drawerTitle: {
      fontSize: '1.2rem',
      fontWeight: 600,
      color: 'black'
    },

    desktopDrawer: {
      width: drawerWidth,
      flexShrink: 0,
      '& .MuiDrawer-paper': {
        width: drawerWidth,
        boxSizing: 'border-box',
        top: 64,
        height: 'calc(100% - 64px)'
      }
    },

    main: {
      flexGrow: 1,
      pt: 10,
      pb: 4
    }
  };
}

export default function Layout() {
  const styles = useStyles();

  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width:900px)');
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();

  const drawer = (
    <Box
      sx={styles.drawerContainer}
      role="presentation"
      onClick={() => !isDesktop && setOpen(false)}
    >
      <Toolbar sx={styles.mobileDrawerSpacer} />

      {isDesktop && (
        <Box sx={styles.drawerTitleContainer}>
          <Typography sx={styles.drawerTitle}>
            Menu
          </Typography>
        </Box>
      )}

      <List>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={Link}
            to={item.path}
            selected={location.pathname === item.path}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={styles.root}>
      <AppBar position="fixed" sx={styles.appBar}>
        <Toolbar>
          {!isDesktop && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setOpen(true)}
              sx={styles.menuButton}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Typography variant="h6" sx={styles.title}>
            FIESC Agenda
          </Typography>

          <Typography variant="body2" sx={styles.userInfo}>
            {user?.name}
            <Box component="span" sx={styles.userRole}>
              [{isAdmin ? 'Administrador' : 'Atendente'}]
            </Box>
          </Typography>

          <Button
            variant="contained"
            startIcon={<LogoutIcon />}
            onClick={logout}
            sx={styles.logoutButton}
          >
            Sair
          </Button>
        </Toolbar>
      </AppBar>

      {isDesktop ? (
        <Drawer variant="permanent" sx={styles.desktopDrawer}>
          {drawer}
        </Drawer>
      ) : (
        <Drawer open={open} onClose={() => setOpen(false)}>
          {drawer}
        </Drawer>
      )}

      <Box component="main" sx={styles.main}>
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}