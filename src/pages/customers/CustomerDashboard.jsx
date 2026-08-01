import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import { localDatabase } from '../../db';
import '../../styles.css';

const petAvatars = {
  "b1b2c3d4-e5f6-4a1b-8c9d-0123456789ab": "/images/luna.png",
  "c1b2c3d4-e5f6-4a1b-8c9d-0123456789ab": "/images/bella.png"
};

function CustomerDashboard() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Customer;

  const [userData, setUserData] = useState(null);
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (token === undefined) {
      return;
    }

    if (!token) {
      navigate('/login');
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

        let userDataResult = null;
        let fetchedPets = [];
        let allAppointments = [];

        if (navigator.onLine) {
          try {
            const userResponse = await fetch(`https://bitian.com.ar:27000/Users/${userId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (userResponse.ok) {
              userDataResult = await userResponse.json();
              await localDatabase.Users.put({ ...userDataResult, Id: userId });
            }

            const petsResponse = await fetch(`https://bitian.com.ar:27000/Pets/user/${userId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (petsResponse.ok) {
              const res = await petsResponse.json();
              fetchedPets = Array.isArray(res) ? res : (res.$values || []);
              const petsToCache = fetchedPets.map(p => ({ ...p, Id: p.id || p.Id, UserId: userId }));
              await localDatabase.Pets.bulkPut(petsToCache);
            }

            const appointmentsResponse = await fetch(`https://bitian.com.ar:27000/Appointments`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (appointmentsResponse.ok) {
              const res = await appointmentsResponse.json();
              allAppointments = Array.isArray(res) ? res : (res.$values || []);
              const appsToCache = allAppointments.map(a => ({ ...a, Id: a.id || a.Id }));
              await localDatabase.ClinicAppointments.bulkPut(appsToCache);
            }
          } catch (e) {
            userDataResult = await localDatabase.Users.get(userId);
            fetchedPets = await localDatabase.Pets.where({ UserId: userId }).toArray();
            allAppointments = await localDatabase.ClinicAppointments.toArray();
          }
        } else {
          userDataResult = await localDatabase.Users.get(userId);
          fetchedPets = await localDatabase.Pets.where({ UserId: userId }).toArray();
          allAppointments = await localDatabase.ClinicAppointments.toArray();
        }

        setUserData(userDataResult);
        setPets(fetchedPets || []);

        const activeAppointments = (allAppointments || []).filter(app => {
          const status = (app.status || app.Status || '').toLowerCase();
          return status !== 'completada' && status !== 'completado';
        });
        
        activeAppointments.sort((a, b) => new Date(a.dateTime || a.DateTime) - new Date(b.dateTime || b.DateTime));
        setAppointments(activeAppointments);

      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [token, navigate, isOnline]);

  const calculateAge = (birthDateString) => {
    if (!birthDateString) return 'Edad desconocida';
    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return 'Edad desconocida';
    
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return `${age} años`;
  };

  const handleLogout = async () => {
    try {
      await fetch('https://bitian.com.ar:27000/Auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });
    } catch (error) {
      console.error(error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      navigate('/');
    }
  };

  if (isLoading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando panel...</h2>
      </div>
    );
  }

  return (
    <div 
      className="dashboard-container" 
      style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.75), rgba(255,255,255,0.75)), url(${theme.bgImage})` }}
    >
      <div 
        className={`overlay ${isSidebarOpen ? 'open' : ''}`} 
        onClick={() => setIsSidebarOpen(false)}
      ></div>

      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-logo">
            <img src="/assets/icons/logo.png" alt="" style={{ width: '160px', height: '160px', objectFit: 'contain' }} />
          </div>
          
          <div className="nav-menu">
            <button className="nav-btn" style={{ backgroundColor: theme.overlay, color: theme.primary }}>
              <img src="/assets/icons/home.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Inicio
            </button>
            <button className="nav-btn">
              <img src="/assets/icons/species.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Mis Mascotas
            </button>
            <button className="nav-btn">
              <img src="/assets/icons/calendar.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Citas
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
        {!isOnline && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: '8px', marginBottom: '20px', fontWeight: '600', fontSize: '14px', border: '1px solid #f87171', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="1" y1="1" x2="23" y2="23"></line>
              <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"></path>
              <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"></path>
              <path d="M10.71 5.05A16 16 0 0 1 22.58 9"></path>
              <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"></path>
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
              <line x1="12" y1="20" x2="12.01" y2="20"></line>
            </svg>
            Estás trabajando sin conexión. Visualizando información guardada en tu dispositivo.
          </div>
        )}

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
              <h1 className="header-title">¡Hola, {userData?.name || userData?.Name || 'Cliente'}!</h1>
              <p className="header-subtitle">Bienvenido de vuelta al seguimiento de tus mascotas.</p>
            </div>
          </div>
          
          <div className="header-actions">
            <button 
              className="btn-primary" 
              onClick={() => navigate('/appointments/new')}
              style={{ backgroundColor: theme.primary, boxShadow: `0 4px 12px ${theme.primary}30` }}
            >
              + Pedir Cita
            </button>
            <div className="avatar">{(userData?.name || userData?.Name || 'U').charAt(0).toUpperCase()}</div>
          </div>
        </div>

        <div className="cards-grid">
          <div className="section-card">
            <h2 className="section-title">
              <img src="/assets/icons/species.png" alt="" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              Mis Mascotas
            </h2>
            <div className="list-container">
              {pets.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px' }}>No tienes mascotas registradas.</p>
              ) : (
                pets.map(pet => (
                  <div key={pet.id || pet.Id} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '12px', minHeight: '96px', boxSizing: 'border-box', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 min-content', minWidth: '150px' }}>
                      <div style={{ width: '60px', height: '60px', borderRadius: '12px', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                        <img 
                          src={petAvatars[String(pet.id || pet.Id).toLowerCase()] || '/assets/images/default.png'} 
                          alt={pet.name || pet.Name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                          onError={(e) => { 
                            e.target.src = '/assets/images/default.png'; 
                          }}
                        />
                      </div>
                      
                      <div style={{ flex: 1, minWidth: 0, paddingRight: '10px' }}>
                        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-word' }}>{pet.name || pet.Name}</h3>
                        <p style={{ margin: 0, fontSize: '14px', color: '#64748b', fontWeight: '500', wordBreak: 'break-word' }}>
                          {pet.breed || pet.Breed || 'Sin raza'} • {calculateAge(pet.birthDate || pet.BirthDate)}
                        </p>
                      </div>
                    </div>
                    <button 
                      className="btn-outline" 
                      onClick={() => navigate(`/pets/${pet.id || pet.Id}/health-card`)}
                      style={{ 
                        color: theme.primary, 
                        border: `1px solid ${theme.primary}`, 
                        backgroundColor: 'transparent',
                        padding: '6px 16px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        flexShrink: 0,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Ver Cartilla
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="section-card">
            <h2 className="section-title">
              <img src="/assets/icons/calendar.png" alt="" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              Próximas Citas
            </h2>
            <div className="list-container">
              {appointments.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px' }}>No tienes citas programadas.</p>
              ) : (
                appointments.map(appointment => {
                  const petName = appointment.petName || appointment.PetName || 'Tu Mascota';
                  const apptDate = new Date(appointment.dateTime || appointment.DateTime);
                  const formattedDate = apptDate.toLocaleDateString();
                  const formattedTime = apptDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const status = appointment.status || appointment.Status || 'Pendiente';
                  const observations = appointment.observations || appointment.Observations;

                  let statusColor = '#c2410c'; 
                  let statusBg = '#ffedd5'; 

                  if (status === 'Aceptada' || status === 'Confirmada') {
                    statusColor = '#15803d';
                    statusBg = '#dcfce7';
                  } else if (status === 'Cancelada' || status === 'Rechazada') {
                    statusColor = '#b91c1c';
                    statusBg = '#fee2e2';
                  }

                  return (
                    <div key={appointment.id || appointment.Id} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px 20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '12px', minHeight: '96px', boxSizing: 'border-box', gap: '12px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1 1 min-content', minWidth: '150px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-word' }}>
                          {appointment.reason || appointment.Reason || 'Consulta General'}
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px', fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                          <span>{formattedDate} - {formattedTime}</span>
                          <span style={{ color: theme.primary, fontWeight: '700' }}>{petName}</span>
                        </div>
                        {observations && (
                          <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', fontStyle: 'italic', wordBreak: 'break-word' }}>
                            {observations}
                          </p>
                        )}
                      </div>
                      <span 
                        style={{ 
                          padding: '6px 16px',
                          borderRadius: '20px',
                          fontSize: '13px',
                          fontWeight: '700',
                          color: statusColor, 
                          backgroundColor: statusBg,
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          marginTop: '2px'
                        }}
                      >
                        {status}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerDashboard;