import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import { localDatabase } from '../../db';
import '../../styles.css';

function NewAppointment() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Customer;

  const [pets, setPets] = useState([]);
  const [formData, setFormData] = useState({
    petId: '',
    date: '',
    time: '',
    type: '',
    customType: '',
    notes: ''
  });

  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [success, setSuccess] = useState(false);
  const [offlineSuccess, setOfflineSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleConnectionChange = () => {
      setIsOffline(!navigator.onLine);
    };

    window.addEventListener('online', handleConnectionChange);
    window.addEventListener('offline', handleConnectionChange);

    return () => {
      window.removeEventListener('online', handleConnectionChange);
      window.removeEventListener('offline', handleConnectionChange);
    };
  }, []);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const loadPetsLocally = async () => {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

        const allLocalPets = await localDatabase.Pets.toArray();
        const userLocalPets = allLocalPets.filter(p => String(p.UserId || p.userId).toLowerCase() === String(userId).toLowerCase());
        setPets(userLocalPets);
      } catch (err) {
        console.error("Error cargando mascotas locales:", err);
      }
    };

    const fetchPets = async () => {
      try {
        if (!navigator.onLine) {
          await loadPetsLocally();
          return;
        }

        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

        const response = await fetch(`https://bitian.com.ar:27000/Pets/user/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const res = await response.json();
          const fetchedPets = Array.isArray(res) ? res : (res.$values || []);

          const normalizedPets = fetchedPets.map(p => ({
            ...p,
            Id: p.Id || p.id,
            UserId: p.UserId || p.userId || userId
          }));

          setPets(normalizedPets);

          if (normalizedPets.length > 0) {
            try {
              await localDatabase.Pets.bulkPut(normalizedPets);
            } catch (e) {
              console.error("Error guardando mascotas en Dexie:", e);
            }
          }
        } else {
          await loadPetsLocally();
        }
      } catch (err) {
        await loadPetsLocally();
      }
    };

    fetchPets();
  }, [token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'customType') {
      const words = value.trim().split(/\s+/);
      if (words.length > 5 && value.length > formData.customType.length) return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setOfflineSuccess(false);

    const finalReason = formData.type === 'Otro' ? formData.customType : formData.type;
    const combinedDateTime = `${formData.date}T${formData.time}:00`;

    const appointmentDto = {
      petId: formData.petId,
      dateTime: combinedDateTime,
      reason: finalReason,
      observations: formData.notes
    };

    const apiUrl = 'https://bitian.com.ar:27000/Appointments';

    if (!navigator.onLine) {
      try {
        await localDatabase.syncQueue.add({
          url: apiUrl,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(appointmentDto),
          actionType: 'CREATE_APPOINTMENT',
          timestamp: new Date().getTime()
        });
        setOfflineSuccess(true);
        setTimeout(() => navigate('/customers/dashboard'), 3000);
        return;
      } catch (err) {
        setError('Error al guardar la cita en el dispositivo.');
        return;
      }
    }

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(appointmentDto)
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => navigate('/customers/dashboard'), 2000);
      } else {
        setError('Hubo un problema al solicitar la cita.');
      }
    } catch (err) {
      setError('Error de conexión con el servidor.');
    }
  };

  return (
    <div className="appointment-container" style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.75), rgba(255,255,255,0.75)), url(${theme.bgImage})` }}>
      <div className="appointment-card">
        <div className="appointment-header">
          <h1 className="appointment-title">Solicitar Nueva Cita</h1>
        </div>

        {isOffline && (
          <div style={{ backgroundColor: '#fff7ed', color: '#9a3412', padding: '12px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #ffedd5', marginBottom: '20px', fontWeight: '600' }}>
            ⚠️ Estás sin conexión. Tu cita se guardará en espera hasta que recuperes internet.
          </div>
        )}

        {success && (
          <div style={{ backgroundColor: '#f0fdf4', color: '#15803d', padding: '12px 14px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #bbf7d0', fontWeight: '500', marginBottom: '20px' }}>
            ¡Cita solicitada con éxito! Redirigiendo...
          </div>
        )}

        {offlineSuccess && (
          <div style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '12px 14px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #fde68a', fontWeight: '500', marginBottom: '20px' }}>
            Cita guardada en tu dispositivo. Se enviará automáticamente al volver la conexión.
          </div>
        )}

        {error && (
          <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '12px 14px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #fecaca', fontWeight: '500', marginBottom: '20px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Seleccionar Mascota</label>
            <select name="petId" value={formData.petId} onChange={handleChange} required className="form-control">
              <option value="" disabled>Elige una mascota</option>
              {pets.map(pet => (
                <option key={pet.Id || pet.id} value={pet.Id || pet.id}>
                  {pet.Name || pet.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Motivo de la Cita</label>
            <select name="type" value={formData.type} onChange={handleChange} required className="form-control">
              <option value="" disabled>Selecciona el motivo</option>
              <option value="Consulta General">Consulta General</option>
              <option value="Vacunación">Vacunación</option>
              <option value="Desparasitación">Desparasitación</option>
              <option value="Urgencia">Urgencia</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          {formData.type === 'Otro' && (
            <div className="form-group">
              <label className="form-label">Indique el motivo (Máximo 5 palabras)</label>
              <input
                type="text"
                name="customType"
                value={formData.customType}
                onChange={handleChange}
                required
                className="form-control"
                placeholder="Ej: Revisión dental"
              />
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Fecha</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} required className="form-control" />
            </div>
            <div className="form-group">
              <label className="form-label">Hora</label>
              <input type="time" name="time" value={formData.time} onChange={handleChange} required className="form-control" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notas u Observaciones</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="4" className="form-control" style={{ resize: 'none' }} placeholder="Escribe aquí cualquier síntoma o detalle relevante..."></textarea>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={() => navigate('/customers/dashboard')}>
              Cancelar
            </button>
            <button type="submit" className="btn-submit" style={{ backgroundColor: theme.primary, boxShadow: `0 4px 12px ${theme.primary}40` }}>
              Confirmar Cita
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewAppointment;