import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import '../../styles.css';

function VetCreateSchedule() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };

  const [vetId, setVetId] = useState(null);
  const [scheduleType, setScheduleType] = useState('clinic');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [pets, setPets] = useState([]);
  const [farms, setFarms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [formData, setFormData] = useState({
    targetId: '', 
    date: '',
    time: '',
    reason: '',
    observations: ''
  });

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.sub;
      setVetId(userId);
    } catch (e) {
      navigate('/login');
      return;
    }

    const fetchOptions = async () => {
      try {
        const [petsResponse, farmsResponse] = await Promise.all([
          fetch('https://bitian.com.ar:27000/Pets', {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch('https://bitian.com.ar:27000/Farms', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);

        if (petsResponse.ok) {
          const petsData = await petsResponse.json();
          setPets(Array.isArray(petsData) ? petsData : (petsData.$values || []));
        }

        if (farmsResponse.ok) {
          const farmsData = await farmsResponse.json();
          setFarms(Array.isArray(farmsData) ? farmsData : (farmsData.$values || []));
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchOptions();
  }, [token, navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleScheduleTypeChange = (type) => {
    setScheduleType(type);
    setSearchTerm('');
    setFormData(prev => ({ ...prev, targetId: '' }));
    setIsDropdownOpen(false);
    setError('');
  };

  const handleOptionClick = (id, name) => {
    setFormData(prev => ({ ...prev, targetId: id }));
    setSearchTerm(name);
    setIsDropdownOpen(false);
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.targetId) {
      setError('Debes seleccionar una opción válida de la lista desplegable.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      const combinedDateTime = `${formData.date}T${formData.time}:00`;
      
      let endpoint = '';
      let payload = {};

      if (scheduleType === 'clinic') {
        endpoint = 'https://bitian.com.ar:27000/Appointments';
        payload = {
          petId: formData.targetId,
          veterinarianId: vetId,
          dateTime: combinedDateTime,
          reason: formData.reason,
          observations: formData.observations,
          status: 'Confirmada'
        };
      } else {
        endpoint = 'https://bitian.com.ar:27000 /FarmVisits';
        payload = {
          farmId: formData.targetId,
          veterinarianId: vetId,
          visitDate: combinedDateTime,
          reason: formData.reason,
          status: 'Confirmada'
        };
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/vets/dashboard');
        }, 2000);
      } else {
        setError('Ha ocurrido un error al guardar la cita. Inténtalo de nuevo.');
      }
    } catch (err) {
      setError('Error de conexión con el servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentOptions = scheduleType === 'clinic' ? pets : farms;
  const filteredOptions = currentOptions.filter(opt =>
    (opt.name || opt.Name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      
      <div className="section-card" style={{ width: '100%', maxWidth: '600px', backgroundColor: '#ffffff', borderRadius: '16px', padding: '32px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        
        <h1 style={{ margin: '0 0 24px 0', fontSize: '24px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>
          Agendar Nueva Cita
        </h1>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', padding: '4px', backgroundColor: '#f1f5f9', borderRadius: '12px' }}>
          <button 
            type="button"
            onClick={() => handleScheduleTypeChange('clinic')}
            style={{ 
              flex: 1, 
              padding: '12px', 
              borderRadius: '8px', 
              border: 'none',
              fontWeight: '600',
              cursor: 'pointer',
              backgroundColor: scheduleType === 'clinic' ? '#ffffff' : 'transparent',
              color: scheduleType === 'clinic' ? theme.primary : '#64748b',
              boxShadow: scheduleType === 'clinic' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Clínica (Mascota)
          </button>
          <button 
            type="button"
            onClick={() => handleScheduleTypeChange('farm')}
            style={{ 
              flex: 1, 
              padding: '12px', 
              borderRadius: '8px', 
              border: 'none',
              fontWeight: '600',
              cursor: 'pointer',
              backgroundColor: scheduleType === 'farm' ? '#ffffff' : 'transparent',
              color: scheduleType === 'farm' ? theme.primary : '#64748b',
              boxShadow: scheduleType === 'farm' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Ganadería (Explotación)
          </button>
        </div>

        {success && (
          <div style={{ backgroundColor: '#f0fdf4', color: '#15803d', padding: '12px 14px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #bbf7d0', fontWeight: '500', marginBottom: '24px' }}>
            ¡Cita agendada con éxito! Redirigiendo...
          </div>
        )}

        {error && (
          <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '24px', fontSize: '14px', textAlign: 'center', border: '1px solid #fecaca', fontWeight: '500' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }} ref={dropdownRef}>
            <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>
              {scheduleType === 'clinic' ? 'Seleccionar Mascota' : 'Seleccionar Explotación'}
            </label>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsDropdownOpen(true);
                  setFormData(prev => ({ ...prev, targetId: '' }));
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder={scheduleType === 'clinic' ? 'Escribe para buscar mascota...' : 'Escribe para buscar explotación...'}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', color: '#0f172a', outlineColor: theme.primary, boxSizing: 'border-box', backgroundColor: '#ffffff' }}
              />
              {isDropdownOpen && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, maxHeight: '200px', overflowY: 'auto', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', zIndex: 10, marginTop: '4px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                  {filteredOptions.length > 0 ? (
                    filteredOptions.map(opt => {
                      const id = opt.id || opt.Id;
                      const name = opt.name || opt.Name;
                      const subtitle = scheduleType === 'clinic' 
                        ? (opt.breed || opt.Breed || 'Mascota')
                        : `REGA: ${opt.regaCode || opt.RegaCode || 'N/A'}`;

                      return (
                        <div
                          key={id}
                          onClick={() => handleOptionClick(id, name)}
                          style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '2px' }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                        >
                          <span style={{ fontSize: '15px', fontWeight: '600', color: '#0f172a' }}>{name}</span>
                          <span style={{ fontSize: '13px', color: '#64748b' }}>{subtitle}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ padding: '12px 16px', fontSize: '14px', color: '#64748b', textAlign: 'center' }}>
                      No se encontraron coincidencias
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 200px' }}>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Fecha</label>
              <input 
                type="date" 
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', color: '#0f172a', outlineColor: theme.primary }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 200px' }}>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Hora</label>
              <input 
                type="time" 
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', color: '#0f172a', outlineColor: theme.primary }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Motivo</label>
            <input 
              type="text" 
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              required
              placeholder="Ej. Revisión general, Vacunación..."
              style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', color: '#0f172a', outlineColor: theme.primary }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Observaciones (Opcional)</label>
            <textarea 
              name="observations"
              value={formData.observations}
              onChange={handleChange}
              placeholder="Añade detalles relevantes para la cita..."
              rows="3"
              style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', color: '#0f172a', outlineColor: theme.primary, resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '12px', flexWrap: 'wrap' }}>
            <button 
              type="button" 
              onClick={() => navigate(-1)}
              style={{ 
                flex: 1, 
                padding: '14px', 
                backgroundColor: 'transparent', 
                border: '1px solid #cbd5e1', 
                borderRadius: '8px', 
                color: '#475569', 
                fontSize: '16px', 
                fontWeight: '600', 
                cursor: 'pointer'
              }}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={isSubmitting}
              style={{ 
                flex: 1, 
                padding: '14px', 
                backgroundColor: theme.primary, 
                border: 'none', 
                borderRadius: '8px', 
                color: '#ffffff', 
                fontSize: '16px', 
                fontWeight: '600', 
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                opacity: isSubmitting ? 0.7 : 1,
                boxShadow: `0 4px 12px ${theme.primary}40`
              }}
            >
              {isSubmitting ? 'Guardando...' : 'Confirmar Cita'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default VetCreateSchedule;