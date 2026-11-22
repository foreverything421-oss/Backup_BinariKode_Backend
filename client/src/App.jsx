import AppRouter from '@/app/routes/AppRouter';
import { ThemeProvider } from '@/shared/context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <AppRouter />
    </ThemeProvider>
  );
}

export default App;
