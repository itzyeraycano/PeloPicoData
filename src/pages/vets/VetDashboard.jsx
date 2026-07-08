import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import '../../styles.css';

function VetDashboard() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg', overlay: '#e0f2fe' };

  const [userData, setUserData] = useState({ name: 'Cargando...' });
  const [vetId, setVetId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  const [pendingRequests, setPendingRequests] = useState([]);
  const [scheduleItems, setScheduleItems] = useState([]);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.sub;
        
        setVetId(userId);

        const userResponse = await fetch(`https://bitian.com.ar:27000/Users/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (userResponse.ok) {
          const data = await userResponse.json();
          const fetchedName = data.name || data.Name || `${data.firstName || data.FirstName || ''} ${data.lastName || data.LastName || ''}`.trim();
          setUserData({ name: fetchedName || 'Veterinario' });
        } else {
          setUserData({ name: 'Veterinario' });
        }

        const pendingResponse = await fetch(`https://bitian.com.ar:27000/VeterinarianSchedule/pending`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (pendingResponse.ok) {
          const pendingData = await pendingResponse.json();
          const pItems = Array.isArray(pendingData) ? pendingData : (pendingData.$values || []);
          setPendingRequests(pItems);
        }

        const scheduleResponse = await fetch(`https://bitian.com.ar:27000/VeterinarianSchedule/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (scheduleResponse.ok) {
          const schedData = await scheduleResponse.json();
          const sItems = Array.isArray(schedData) ? schedData : (schedData.$values || []);
          setScheduleItems(sItems);
        }

      } catch (error) {
        setUserData({ name: 'Veterinario' });
      }
    };

    fetchDashboardData();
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

  const handleDecision = async (id, isAccepted) => {
    const item = pendingRequests.find(req => req.id === id || req.Id === id);
    if (!item || !vetId) return;

    try {
      const response = await fetch('https://bitian.com.ar:27000/VeterinarianSchedule/decision', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: item.id || item.Id,
          type: item.type || item.Type,
          veterinarianId: vetId,
          isAccepted: isAccepted
        })
      });

      if (response.ok) {
        setPendingRequests(prev => prev.filter(req => req.id !== id && req.Id !== id));
        if (isAccepted) {
          setScheduleItems(prev => [...prev, { ...item, status: 'Aceptada', Status: 'Aceptada' }]);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const agendaItems = scheduleItems.filter(item => {
    const status = (item.status || item.Status || '').toLowerCase();
    
    if (status === 'pendiente' || status === 'rechazada' || status === 'rechazado' || status === 'completada' || status === 'completado') {
      return false;
    }
    
    const itemDate = item.date || item.Date;
    if (!itemDate) return false;

    let formattedItemDate = '';
    if (typeof itemDate === 'string' && itemDate.length >= 10) {
      formattedItemDate = itemDate.substring(0, 10);
    } else {
      const dObj = new Date(itemDate);
      if (!isNaN(dObj.getTime())) {
        formattedItemDate = `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, '0')}-${String(dObj.getDate()).padStart(2, '0')}`;
      }
    }
    
    return formattedItemDate === selectedDate;
  }).sort((a, b) => new Date(a.date || a.Date) - new Date(b.date || b.Date));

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
            <img src="/assets/icons/logo_vet.png" alt="" style={{ width: '160px', height: '160px', objectFit: 'contain' }} />
          </div>
          
          <div className="nav-menu">
            <button className="nav-btn" style={{ backgroundColor: theme.overlay, color: theme.primary }}>
              <img src="/assets/icons/home.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              Inicio
            </button>
            <button className="nav-btn" onClick={() => navigate('/vets/clinic')}>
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
              <h1 className="header-title">¡Hola, {userData.name}!</h1>
              <p className="header-subtitle">Bienvenido al panel de veterinaria.</p>
            </div>
          </div>
          
          <div className="header-actions">
            <button 
              className="btn-primary" 
              onClick={() => navigate('/vets/schedule/new')}
              style={{ backgroundColor: theme.primary, boxShadow: `0 4px 12px ${theme.primary}30` }}
            >
              + Nueva Cita
            </button>
            <div className="avatar" style={{ backgroundColor: theme.primary }}>
              {userData.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        <div className="cards-grid">
          <div className="section-card">
            <h2 className="section-title">
              <img src="/assets/icons/calendar.png" alt="" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              Solicitudes Pendientes
            </h2>
            <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'nowrap', overflowX: 'auto', gap: '16px', padding: '12px 8px 24px 8px', scrollbarWidth: 'thin', width: '100%', boxSizing: 'border-box' }}>
              {pendingRequests.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px' }}>No hay solicitudes pendientes.</p>
              ) : (
                pendingRequests.map(req => {
                  const reqDate = new Date(req.date || req.Date);
                  const formattedDateTime = isNaN(reqDate.getTime()) ? 'Fecha desconocida' : `${reqDate.toLocaleDateString()} - ${reqDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;

                  return (
                    <div key={req.id || req.Id} className="list-item" style={{ display: 'flex', flex: '0 0 auto', width: '280px', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '24px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: theme.primary, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {req.type || req.Type}
                      </span>
                      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-word', width: '100%' }}>
                        {req.targetName || req.TargetName}
                      </h3>
                      <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '4px', wordBreak: 'break-word', width: '100%' }}>
                        <span><strong>Fecha:</strong> {formattedDateTime}</span>
                        <span><strong>Motivo:</strong> {req.reason || req.Reason}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
                        <button 
                          className="btn-outline"
                          onClick={() => handleDecision(req.id || req.Id, true)} 
                          style={{ flex: 1, borderColor: '#15803d', color: '#15803d' }}
                        >
                          Aceptar
                        </button>
                        <button 
                          className="btn-outline"
                          onClick={() => handleDecision(req.id || req.Id, false)} 
                          style={{ flex: 1, borderColor: '#b91c1c', color: '#b91c1c' }}
                        >
                          Rechazar
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="cards-grid" style={{ marginTop: '30px' }}>
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                <img src="/assets/icons/calendar.png" alt="" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
                Agenda
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #e2e8f0', padding: '8px 16px', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  style={{ border: 'none', backgroundColor: 'transparent', fontSize: '14px', fontWeight: '600', color: '#475569', outline: 'none', fontFamily: 'inherit' }}
                />
              </div>
            </div>
            
            <div className="list-container">
              {agendaItems.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px' }}>No tienes citas programadas para este día.</p>
              ) : (
                agendaItems.map(item => {
                  const itemDate = new Date(item.date || item.Date);
                  const formattedTime = isNaN(itemDate.getTime()) ? '--:--' : itemDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

                  return (
                    <div key={item.id || item.Id} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px 20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', minHeight: '80px', boxSizing: 'border-box', gap: '16px' }}>
                      
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingRight: '20px', borderRight: '2px solid #e2e8f0', minWidth: '70px', height: '100%' }}>
                        <span style={{ fontSize: '18px', fontWeight: '800', color: theme.primary }}>{formattedTime}</span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: 0 }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-word' }}>
                          {item.targetName || item.TargetName}
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px', fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                          <span style={{ color: theme.primary, fontWeight: '700' }}>{item.type || item.Type}</span>
                          <span>•</span>
                          <span style={{ wordBreak: 'break-word' }}>{item.reason || item.Reason}</span>
                        </div>
                      </div>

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

export default VetDashboard;