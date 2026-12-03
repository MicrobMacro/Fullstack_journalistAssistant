import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import App from './app/App';
import './style.css';

const theme = createTheme({
  palette: { primary: { main: '#fee44d', contrastText: '#161616' }, text: { primary: '#161616' } },
  typography: { fontFamily: 'Arial, sans-serif', button: { textTransform: 'none', fontWeight: 800 } },
  shape: { borderRadius: 0 },
});

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={theme}>
    <BrowserRouter><App /></BrowserRouter>
  </ThemeProvider>,
);
