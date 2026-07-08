import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { roleThemes } from '../utils/themeData';

function Register() {
  const [searchParams] = useSearchParams();
  const selectedRole = searchParams.get('role') || 'Customer';
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    nif: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Ahora usamos directamente el tema del rol seleccionado para el fondo y colores
  const theme = roleThemes[selectedRole] || roleThemes.Customer;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('https://bitian.com.ar:27000/Auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...formData, 
          role: selectedRole // Enviamos el rol detectado de la URL al backend
        })
      });

      if (!response.ok) {
        throw new Error('Error al registrar la cuenta. Verifica los datos.');
      }

      setSuccess(true);
      setTimeout(() => {
        navigate(`/login?role=${selectedRole}`);
      }, 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ 
      height: '100vh', 
      width: '100vw', 
      overflow: 'hidden', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      backgroundImage: `url(${theme.bgImage})`, // Fondo dinámico por rol
      backgroundSize: 'cover', 
      backgroundPosition: 'center', 
      padding: '20px', 
      fontFamily: '"Segoe UI", Roboto, sans-serif' 
    }}>
      
      {/* Capa de color dinámica (overlay) */}
      <div style={{ 
        position: 'absolute', 
        top: 0, left: 0, right: 0, bottom: 0, 
        backgroundColor: theme.overlay, 
        zIndex: 0 
      }} />

      <div style={{ 
        position: 'relative', 
        zIndex: 1, 
        backgroundColor: '#ffffff', 
        padding: '40px', 
        borderRadius: '16px', 
        boxShadow: '0 8px 30px rgba(0,0,0,0.15)', 
        maxWidth: '500px', 
        width: '100%', 
        maxHeight: '90vh', 
        overflowY: 'auto' 
      }}>
        
        <button className="back-btn" onClick={() => navigate(`/login?role=${selectedRole}`)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', padding: '0' }}>
          ← Volver al inicio de sesión
        </button>

        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-block', backgroundColor: '#fff', padding: '16px', borderRadius: '50%', marginBottom: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img src={theme.icon} alt={theme.label} style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
            </span>
          </div>
          <h1 style={{ fontSize: '26px', color: '#1a1a1a', margin: '0', fontWeight: '700' }}>Registro</h1>
          <p style={{ color: theme.primary, fontWeight: '700', fontSize: '13px', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Nuevo {theme.label}
          </p>
        </div>

        {success && (
          <div style={{ backgroundColor: '#f0fdf4', color: '#15803d', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #bbf7d0', fontWeight: '500', marginBottom: '20px' }}>
            ¡Registro exitoso! Redirigiendo al inicio de sesión...
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Nombre Completo</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Correo Electrónico</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Contraseña</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>NIF / DNI</label>
            <input type="text" name="nif" value={formData.nif} onChange={handleChange} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Teléfono</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Dirección</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} />
          </div>

          {error && (
            <div style={{ gridColumn: '1 / -1', backgroundColor: '#fef2f2', color: '#ef4444', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #fca5a5', fontWeight: '500' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" style={{ gridColumn: '1 / -1', padding: '14px', fontSize: '16px', borderRadius: '10px', cursor: 'pointer', backgroundColor: theme.primary, color: 'white', border: 'none', fontWeight: '600', marginTop: '10px', boxShadow: `0 4px 12px ${theme.primary}40` }}>
            Crear Cuenta
          </button>
        </form>

        <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
          ¿Ya tienes una cuenta?{' '}
          <Link to={`/login?role=${selectedRole}`} style={{ color: theme.primary, fontWeight: '600', textDecoration: 'none' }}>
            Inicia sesión
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;