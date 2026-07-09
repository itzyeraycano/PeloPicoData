import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import '../../styles.css';

function RequestVisit() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Rancher;

  const [holdings, setHoldings] = useState([]);
  const [formData, setFormData] = useState({
    holdingId: '',
    date: '',
    time: '',
    reasonType: '',
    customReason: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;

    const fetchHoldings = async () => {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.sub;

        const response = await fetch(`https://bitian.com.ar:27000/Farms/user/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const res = await response.json();
          const fetchedFarms = Array.isArray(res) ? res : (res.$values || []);
          setHoldings(fetchedFarms);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchHoldings();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const finalReason = formData.reasonType === 'Otro' ? formData.customReason : formData.reasonType;
    const visitDateTime = `${formData.date}T${formData.time}:00`;

    const newVisit = {
      farmId: formData.holdingId,
      visitDate: visitDateTime,
      reason: finalReason,
      status: "Pendiente"
    };

    try {
      const response = await fetch('https://bitian.com.ar:27000/FarmVisits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newVisit)
      });

      if (response.ok) {
        navigate('/ranchers/dashboard');
      } else {
        console.error("Error", response.statusText);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="appointment-container" 
      style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.75), rgba(255,255,255,0.75)), url(${theme.bgImage})` }}
    >
      <div className="appointment-card">
        <div className="appointment-header">
          <h1 className="appointment-title">Solicitar Nueva Visita</h1>
          <p style={{ color: '#64748b', marginTop: '8px', fontSize: '15px' }}>
            Completa los datos para programar la visita a tu explotación.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Explotación</label>
            <select 
              className="form-control"
              value={formData.holdingId}
              onChange={(e) => setFormData({...formData, holdingId: e.target.value})}
              required
            >
              <option value="" disabled>Selecciona una explotación</option>
              {holdings.map(farm => (
                <option key={farm.id || farm.Id} value={farm.id || farm.Id}>
                  {farm.name || farm.Name} - REGA: {farm.regaCode || farm.RegaCode || farm.rega || farm.Rega}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Fecha de la visita</label>
              <input 
                type="date" 
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Hora aproximada</label>
              <input 
                type="time" 
                className="form-control"
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Motivo de la visita</label>
            <select 
              className="form-control"
              value={formData.reasonType}
              onChange={(e) => setFormData({...formData, reasonType: e.target.value})}
              required
            >
              <option value="" disabled>Selecciona el motivo principal</option>
              <option value="Saneamiento Oficial">Saneamiento Oficial</option>
              <option value="Revisión General">Revisión General</option>
              <option value="Tratamiento">Tratamiento Médico</option>
              <option value="Urgencia">Urgencia</option>
              <option value="Otro">Otro motivo</option>
            </select>
          </div>

          {formData.reasonType === 'Otro' && (
            <div className="form-group" style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
              <label className="form-label">Especificar motivo</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="Describe brevemente el motivo..."
                value={formData.customReason}
                onChange={(e) => setFormData({...formData, customReason: e.target.value})}
                required
              />
            </div>
          )}

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-cancel"
              onClick={() => navigate('/ranchers/dashboard')}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-submit"
              style={{ backgroundColor: theme.primary }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Solicitando...' : 'Confirmar Visita'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RequestVisit;