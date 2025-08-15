import { createTheme } from '@mui/material/styles';

export const darkOrangeTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#FF8C00', // Dark Orange
    },
    background: {
      default: '#000000', // Black
      paper: '#222222', // Dark Gray for paper components
    },
    text: {
      primary: '#FFFFFF', // White text
      secondary: '#FF8C00', // Dark Orange for highlights
    },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#333333',
          border: '1px solid #FF8C00',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderColor: '#FF8C00',
          color: '#FF8C00',
          '&:hover': {
            backgroundColor: 'rgba(255, 140, 0, 0.1)',
          },
        },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: 'rgba(255, 140, 0, 0.1)',
          },
        },
      },
    },
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    h6: {
      color: '#FF8C00',
    },
  },
});
