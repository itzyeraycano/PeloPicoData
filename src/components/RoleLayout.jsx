import { useAuth } from '../context/AuthContext';
import { roleThemes } from '../utils/themeData';

function RoleLayout({ children }) {
  const { user } = useAuth();
  const theme = roleThemes[user?.role] || roleThemes.Customer;

  return (
    <div style={{ 
      minHeight: '100vh', 
      padding: '40px',
      backgroundImage: `linear-gradient(rgba(255,255,255,0.95), rgba(255,255,255,0.95)), url(${theme.bgImage})`,
      backgroundSize: 'cover',
      backgroundAttachment: 'fixed',
      fontFamily: '"Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {children}
      </div>
    </div>
  );
}

export default RoleLayout;