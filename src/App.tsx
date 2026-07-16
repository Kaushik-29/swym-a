import { MerchantProvider } from './context/MerchantContext';
import { DashboardPage } from './pages/DashboardPage';

function App() {
  return (
    <MerchantProvider>
      <DashboardPage />
    </MerchantProvider>
  );
}

export default App;
