import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetClinicDashboard() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg', overlay: '#e0f2fe' };

  const [pets, setPets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchPets = async () => {
      try {
        const response = await fetch('https://bitian.com.ar:27000/Pets', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setPets(Array.isArray(data) ? data : (data.$values || []));
        }
      } catch (error) {
      }
    };

    fetchPets();
  }, [token, navigate]);

  const handleLogout = async () => {
    if (typeof window !== 'undefined') {
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
    }
    navigate('/');
  };

  const filteredPets = pets.filter(pet => {
    const searchLower = searchTerm.toLowerCase();
    const petName = (pet.name || pet.Name || '').toLowerCase();
    const userName = (pet.userName || pet.UserName || '').toLowerCase();
    return petName.includes(searchLower) || userName.includes(searchLower);
  });

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})` }}>
      
      <div className={`overlay ${isSidebarOpen ? 'open' : ''}`} onClick={() => setSearchTerm('')}></div>

      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-logo">
            <img src="/assets/icons/logo_vet.png" alt="" style={{ width: '160px', height: '160px', objectFit: 'contain' }} />
          </div>
          
          <div className="nav-menu">
            <button className="nav-btn" onClick={() => navigate('/vets/dashboard')}>
              <img src="/assets/icons/home.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Inicio
            </button>
            <button className="nav-btn" style={{ backgroundColor: theme.overlay, color: theme.primary }}>
              <img src="/assets/icons/species.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Módulo Clínico
            </button>
            <button className="nav-btn" onClick={() => navigate('/vets/farm')}>
              <img src="/assets/icons/cow.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Módulo Ganadero
            </button>
            <button className="nav-btn">
              <img src="/assets/icons/settings.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Ajustes
            </button>
          </div>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <img src="/assets/icons/logout.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
          Cerrar Sesión
        </button>
      </div>

      <div className="main-content">
        <div className="header-container">
          <div className="header-title-box">
            <button className="hamburger-btn" onClick={() => setIsSidebarOpen(true)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div>
              <h1 className="header-title" style={{ fontSize: '28px', fontWeight: '800' }}>Módulo Clínico</h1>
              <p className="header-subtitle">Gestión de mascotas y cartillas</p>
            </div>
          </div>
        </div>

        <div className="section-card" style={{ maxWidth: '800px', margin: '0 auto', padding: '32px', backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
            <label style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>Buscar Mascota</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', opacity: 0.5 }}>🔍</span>
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nombre de la mascota o propietario..."
                style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', outlineColor: theme.primary, boxSizing: 'border-box', backgroundColor: '#f8fafc' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredPets.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>No se encontraron mascotas.</p>
            ) : (
              filteredPets.map(pet => (
                <div 
                  key={pet.id || pet.Id} 
                  onClick={() => navigate(`/vets/clinic/pets/${pet.id || pet.Id}`)}
                  style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                  onMouseOver={(e) => { e.currentTarget.style.borderColor = theme.primary; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.02)'; }}
                >
                  <img 
                    src={pet.imageUrl || pet.ImageUrl || '/assets/icons/default-pet.png'} 
                    alt="" 
                    style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', backgroundColor: '#f1f5f9' }} 
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-word' }}>{pet.name || pet.Name}</h3>
                    <p style={{ margin: 0, fontSize: '14px', color: '#64748b', wordBreak: 'break-word' }}>
                      {pet.breed || pet.Breed || 'Sin raza'} • Propietario: {pet.userName || pet.UserName || 'Desconocido'}
                    </p>
                  </div>
                  <span style={{ color: theme.primary, fontWeight: '700', fontSize: '20px' }}>→</span>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default VetClinicDashboard;