import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetAddFarmTreatment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [formData, setFormData] = useState({
    crotal: '',
    observations: '',
    medication: '',
    dose: '',
    waitTime: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      let finalVetId = user?.id || user?.Id;

      if (!finalVetId && token) {
        try {
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
          const decoded = JSON.parse(jsonPayload);
          
          finalVetId = decoded.id || 
                       decoded.Id || 
                       decoded.nameid || 
                       decoded.NameIdentifier || 
                       decoded.sub ||
                       decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
        } catch (err) {
        }
      }

      if (!finalVetId) {
        setErrorMsg('No se pudo identificar la sesión del veterinario.');
        setIsSubmitting(false);
        return;
      }

      const payload = {
        Id: "00000000-0000-0000-0000-000000000000",
        VisitId: "00000000-0000-0000-0000-000000000000",
        FarmId: id,
        VeterinarianId: finalVetId,
        EarTagNumber: formData.crotal,
        Observations: formData.observations,
        Medication: formData.medication,
        Dose: formData.dose,
        WithdrawalPeriodDays: parseInt(formData.waitTime, 10) || 0,
        VisitDate: new Date().toISOString()
      };

      const response = await fetch(`https://bitian.com.ar:27000/FarmTreatments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        navigate(`/vets/farm/holdings/${id}`);
      } else {
        const errorData = await response.json();
        const backendMessage = errorData.error || errorData.title || JSON.stringify(errorData.errors || errorData);
        setErrorMsg(`Bloqueo del servidor: ${backendMessage}`);
      }
    } catch (error) {
      setErrorMsg('Error de conexión al servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '600px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            onClick={() => navigate(-1)} 
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#0f172a' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </button>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Añadir Tratamiento</h1>
        </div>

        <div style={{ padding: '32px 24px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Crotal:</label>
              <input 
                type="text" 
                name="crotal"
                value={formData.crotal}
                onChange={handleChange}
                required
                style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, textAlign: 'center' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Tratamiento / Observaciones</label>
              <textarea 
                name="observations"
                value={formData.observations}
                onChange={handleChange}
                required
                rows="4"
                style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, resize: 'vertical', textAlign: 'center' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Medicamento Suministrado</label>
              <input 
                type="text" 
                name="medication"
                value={formData.medication}
                onChange={handleChange}
                required
                style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, textAlign: 'center' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Dosis</label>
              <input 
                type="text" 
                name="dose"
                value={formData.dose}
                onChange={handleChange}
                required
                style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, textAlign: 'center' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Tiempo de espera (días)</label>
              <input 
                type="number" 
                name="waitTime"
                value={formData.waitTime}
                onChange={handleChange}
                min="0"
                required
                style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, textAlign: 'center' }}
              />
            </div>

            {errorMsg && (
              <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', color: '#b91c1c', textAlign: 'center', fontWeight: '600' }}>
                {errorMsg}
              </div>
            )}

            <button 
              type="submit" 
              disabled={isSubmitting}
              style={{ marginTop: '12px', padding: '16px', backgroundColor: theme.primary, border: 'none', borderRadius: '12px', color: '#ffffff', fontSize: '18px', fontWeight: '700', cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1, boxShadow: `0 4px 12px ${theme.primary}40`, width: '100%', maxWidth: '250px', alignSelf: 'center' }}
            >
              {isSubmitting ? 'Guardando...' : 'Guardar'}
            </button>
            
          </form>
          
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
            <button 
              onClick={() => navigate('/vets/dashboard')}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <span style={{ fontSize: '14px', fontWeight: '600' }}>Volver al inicio</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default VetAddFarmTreatment;