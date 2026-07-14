import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleThemes } from '../utils/themeData';

function Login() {
  const [searchParams] = useSearchParams();
  const selectedRole = searchParams.get('role') || 'Customer';
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const theme = roleThemes[selectedRole] || roleThemes.Customer;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('https://bitian.com.ar:27000/Auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password }),
          credentials: 'include' 
      });

      if (!response.ok) {
        throw new Error('Credenciales incorrectas o usuario no válido');
      }

      const data = await response.json();
      
      if (!data.role) {
        throw new Error('Error: El servidor no ha devuelto el rol del usuario.');
      }

      login(data.token, data.role);

      const normalizedRole = data.role.toLowerCase();

      if (normalizedRole === 'vet') {
        navigate('/vets/dashboard');
      } else if (normalizedRole === 'customer') {
        navigate('/customers/dashboard');
      } else if (normalizedRole === 'rancher') {
        navigate('/ranchers/dashboard');
      } else {
        throw new Error(`Error: Rol no reconocido (${data.role})`);
      }
      
    } catch (err) {
      setError(err.message);
    }
  };

  const EyeOpenIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  );

  const EyeClosedIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
      <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
  );

  return (
    <div style={{ height: '100vh', width: '100vw', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: `url(${theme.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center', transition: 'background-image 0.5s ease', fontFamily: '"Segoe UI", Roboto, sans-serif' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.overlay, zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, backgroundColor: '#ffffff', padding: '40px', borderRadius: '16px', boxShadow: '0 8px 30px rgba(0,0,0,0.1)', maxWidth: '400px', width: '100%' }}>
        <button className="back-btn" onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', padding: '0' }}>
          ← Volver atrás
        </button>

        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-block', backgroundColor: '#fff', padding: '16px', borderRadius: '50%', marginBottom: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img src={theme.icon} alt={theme.label} style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
            </span>
          </div>
          <h1 style={{ fontSize: '26px', color: '#1a1a1a', margin: '0', fontWeight: '700' }}>PeloPicoData</h1>
          <p style={{ color: theme.primary, fontWeight: '700', fontSize: '13px', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Acceso {theme.label}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Correo Electrónico</label>
            <input type="email" autoComplete="new-password" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Contraseña</label>
            <div style={{ position: 'relative' }}>
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px 16px', paddingRight: '45px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }} title={showPassword ? "Ocultar contraseña" : "Ver contraseña"}>
                {showPassword ? <EyeClosedIcon /> : <EyeOpenIcon />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #fca5a5', fontWeight: '500' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" style={{ padding: '14px', fontSize: '16px', borderRadius: '10px', cursor: 'pointer', backgroundColor: theme.primary, color: 'white', border: 'none', fontWeight: '600', marginTop: '10px', boxShadow: `0 4px 12px ${theme.primary}40` }}>
            Ingresar al Panel
          </button>
        </form>

        {selectedRole !== 'Vet' && (
          <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
            ¿No tienes cuenta?{' '}
            <Link to={`/register?role=${selectedRole}`} style={{ color: theme.primary, fontWeight: '600', textDecoration: 'none' }}>
              Regístrate aquí
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Login;