import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import '../../styles.css';

function RancherDashboard() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Rancher;

  const [userData, setUserData] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [visits, setVisits] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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
        const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.sub;

        const userResponse = await fetch(`https://bitian.com.ar:27000/Users/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (userResponse.ok) {
          const userResult = await userResponse.json();
          setUserData(userResult);
        }

        const farmsResponse = await fetch(`https://bitian.com.ar:27000/Farms/user/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        let fetchedFarms = [];
        if (farmsResponse.ok) {
          const res = await farmsResponse.json();
          fetchedFarms = Array.isArray(res) ? res : (res.$values || []);
          setHoldings(fetchedFarms);
        }

        let allVisits = [];
        for (const farm of fetchedFarms) {
          const farmId = farm.id || farm.Id;
          const visitsResponse = await fetch(`https://bitian.com.ar:27000/FarmVisits/${farmId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });

          if (visitsResponse.ok) {
            const res = await visitsResponse.json();
            const farmVisits = Array.isArray(res) ? res : (res.$values || []);
            const visitsWithFarmName = farmVisits.map(v => ({
              ...v,
              holdingName: farm.name || farm.Name
            }));
            allVisits = [...allVisits, ...visitsWithFarmName];
          }
        }

        allVisits.sort((a, b) => {
          const dateA = new Date(a.visitDate || a.VisitDate || a.dateTime || a.DateTime || a.date || a.Date);
          const dateB = new Date(b.visitDate || b.VisitDate || b.dateTime || b.DateTime || b.date || b.Date);
          return dateA - dateB;
        });

        const activeVisits = allVisits.filter(v => {
          const status = (v.status || v.Status || '').toLowerCase();
          return status !== 'completada' && status !== 'completado';
        });
        
        setVisits(activeVisits);

      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [token, navigate]);

  const handleLogout = async () => {
    try {
      await fetch('https://bitian.com.ar:27000/Auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      console.error(error);
    } finally {
      if (typeof window !== 'undefined') {
        document.cookie.split(";").forEach((c) => {
          document.cookie = c
            .replace(/^ +/, "")
            .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
        });
      }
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
            <img src="/assets/icons/logo_rancher.png" alt="" style={{ width: '160px', height: '160px', objectFit: 'contain' }} />
          </div>
          
          <div className="nav-menu">
            <button className="nav-btn" style={{ backgroundColor: theme.overlay, color: theme.primary }}>
              <img src="/assets/icons/home.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Inicio
            </button>
            <button className="nav-btn">
              <img src="/assets/icons/cow.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Explotaciones
            </button>
            <button className="nav-btn">
              <img src="/assets/icons/calendar.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Visitas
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
              <h1 className="header-title">¡Hola, {userData?.name || userData?.Name || 'Ganadero'}!</h1>
              <p className="header-subtitle">Bienvenido al panel de gestión ganadera.</p>
            </div>
          </div>
          
          <div className="header-actions">
            <button 
              className="btn-primary" 
              onClick={() => navigate('/ranchers/visits/new')}
              style={{ backgroundColor: theme.primary, boxShadow: `0 4px 12px ${theme.primary}30` }}
            >
              + Pedir Visita
            </button>
            <div className="avatar">{(userData?.name || userData?.Name || 'G').charAt(0).toUpperCase()}</div>
          </div>
        </div>

        <div className="cards-grid">
          <div className="section-card">
            <h2 className="section-title">
              <img src="/assets/icons/species.png" alt="" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              Mis Explotaciones
            </h2>
            <div className="list-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {holdings.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px' }}>No hay explotaciones registradas.</p>
              ) : (
                holdings.map(holding => (
                  <div key={holding.id || holding.Id} className="list-item" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '24px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', boxSizing: 'border-box' }}>
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-word', width: '100%' }}>{holding.name || holding.Name}</h3>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '4px', wordBreak: 'break-word', width: '100%' }}>
                      <span><strong>REGA:</strong> {holding.regaCode || holding.RegaCode || holding.rega || holding.Rega || 'No disponible'}</span>
                      <span><strong>Especie:</strong> {holding.species || holding.Species || 'No disponible'}</span>
                    </div>
                    <button 
                      className="btn-outline" 
                      onClick={() => navigate(`/ranchers/holdings/${holding.id || holding.Id}`)}
                      style={{ 
                        color: theme.primary, 
                        border: `1px solid ${theme.primary}`, 
                        backgroundColor: 'transparent',
                        padding: '8px 24px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        width: '100%',
                        flexShrink: 0
                      }}
                    >
                      Ver Explotación
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="section-card">
            <h2 className="section-title">
              <img src="/assets/icons/calendar.png" alt="" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              Próximas Visitas
            </h2>
            <div className="list-container">
              {visits.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px' }}>No tienes visitas programadas.</p>
              ) : (
                visits.map(visit => {
                  const visitDateRaw = visit.visitDate || visit.VisitDate || visit.dateTime || visit.DateTime || visit.date || visit.Date;
                  const visitDate = new Date(visitDateRaw);
                  
                  let formattedDate = 'Fecha sin confirmar';
                  let formattedTime = '';
                  
                  if (!isNaN(visitDate.getTime())) {
                    formattedDate = visitDate.toLocaleDateString();
                    formattedTime = visitDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  }
                  
                  const statusRaw = visit.status || visit.Status || 'Pendiente';
                  const statusLower = String(statusRaw).toLowerCase();
                  
                  let statusColor = '#c2410c'; 
                  let statusBg = '#ffedd5'; 
                  
                  if (statusLower === 'aceptada' || statusLower === 'confirmada') {
                    statusColor = '#15803d';
                    statusBg = '#dcfce7';
                  } else if (statusLower === 'cancelada' || statusLower === 'rechazada') {
                    statusColor = '#b91c1c';
                    statusBg = '#fee2e2';
                  }

                  return (
                    <div key={visit.id || visit.Id} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px 20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '12px', minHeight: '96px', boxSizing: 'border-box', gap: '12px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1 1 min-content', minWidth: '150px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-word' }}>
                          {visit.reason || visit.Reason || 'Visita General'}
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px', fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                          <span>{formattedDate} {formattedTime && `- ${formattedTime}`}</span>
                          <span style={{ color: theme.primary, fontWeight: '700', wordBreak: 'break-word' }}>{visit.holdingName}</span>
                        </div>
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
                        {statusRaw}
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

export default RancherDashboard;