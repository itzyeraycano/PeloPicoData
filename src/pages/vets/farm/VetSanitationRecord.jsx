import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetSanitationRecord() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const getInitialData = () => {
    const data = location.state?.parsedData;
    
    if (!data) {
      return {
        campaignId: '',
        visitId: '',
        veterinarianId: '',
        date: new Date().toISOString().split('T')[0],
        campaign: '',
        globalResult: 'Negativo',
        positiveAnimals: []
      };
    }

    const parsedDate = data.visitDate || data.VisitDate;
    const resultVal = data.overallResult || data.OverallResult;

    return {
      campaignId: data.id || data.Id || '',
      visitId: data.visitId || data.VisitId || '',
      veterinarianId: data.veterinarianId || data.VeterinarianId || '',
      date: parsedDate ? new Date(parsedDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      campaign: data.campaignType || data.CampaignType || '',
      globalResult: resultVal === 'Positivo' ? 'Positivo' : 'Negativo',
      positiveAnimals: data.positiveAnimals || data.PositiveAnimals || []
    };
  };

  const [sanitationData, setSanitationData] = useState(getInitialData());

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      let finalVetId = sanitationData.veterinarianId || user?.id || user?.Id;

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

      if (!finalVetId || finalVetId === '00000000-0000-0000-0000-000000000000') {
        setFeedback({ type: 'error', message: 'No se pudo identificar la sesión del veterinario. Inicia sesión nuevamente.' });
        setIsSubmitting(false);
        return;
      }

      const formattedAnimals = sanitationData.positiveAnimals.map(animal => 
        typeof animal === 'string' ? animal : (animal.crotal || '')
      ).filter(a => a !== '');

      const payload = {
        Id: sanitationData.campaignId,
        VisitId: sanitationData.visitId,
        VeterinarianId: finalVetId,
        FarmId: id,
        VisitDate: new Date(sanitationData.date).toISOString(),
        CampaignType: sanitationData.campaign,
        OverallResult: sanitationData.globalResult,
        PositiveAnimals: formattedAnimals
      };

      const response = await fetch(`https://bitian.com.ar:27000/SanitationCampaigns/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setFeedback({ type: 'success', message: 'Saneamiento registrado correctamente.' });
        setTimeout(() => {
          navigate(`/vets/farm/holdings/${id}`);
        }, 2000);
      } else {
        const errorData = await response.json();
        setFeedback({ type: 'error', message: errorData.error || 'No se ha podido guardar el saneamiento. Revisa los datos.' });
      }
    } catch (error) {
      setFeedback({ type: 'error', message: 'Error de conexión con el servidor.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.95), rgba(248,250,252,0.95)), url(${theme.bgImage})`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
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
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Registrar Saneamiento</h1>
        </div>

        <div style={{ padding: '32px 24px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginBottom: '32px', fontSize: '18px', color: '#0f172a' }}>
            <div><strong>Fecha:</strong> {new Date(sanitationData.date).toLocaleDateString()}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <strong>Campaña:</strong> 
              <input 
                type="text" 
                value={sanitationData.campaign}
                onChange={(e) => setSanitationData(prev => ({ ...prev, campaign: e.target.value }))}
                placeholder="Nombre de la campaña..."
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px', outlineColor: theme.primary }}
              />
            </div>
            <div>
              <strong>Resultado Global:</strong> <span style={{ color: sanitationData.globalResult === 'Positivo' ? '#b91c1c' : '#15803d', fontWeight: '800' }}>{sanitationData.globalResult}</span>
            </div>
          </div>

          <div style={{ marginBottom: '32px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '16px' }}>Animales Positivos</h2>
            
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
              <div style={{ backgroundColor: '#f1f5f9', padding: '12px', fontWeight: '700', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                Crotales
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {sanitationData.positiveAnimals.length === 0 ? (
                  <div style={{ padding: '16px', color: '#64748b' }}>No se han detectado positivos en el archivo.</div>
                ) : (
                  sanitationData.positiveAnimals.map((animal, index) => {
                    const crotal = typeof animal === 'string' ? animal : (animal.crotal || '');
                    return (
                      <div key={index} style={{ padding: '12px', borderBottom: index !== sanitationData.positiveAnimals.length - 1 ? '1px solid #e2e8f0' : 'none', backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', fontWeight: '600', color: '#0f172a' }}>
                        {crotal}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
            
            {feedback.message && (
              <div style={{ padding: '12px 16px', borderRadius: '8px', width: '100%', maxWidth: '400px', textAlign: 'center', fontWeight: '600', fontSize: '14px', color: feedback.type === 'success' ? '#15803d' : '#b91c1c', backgroundColor: feedback.type === 'success' ? '#dcfce7' : '#fee2e2', border: `1px solid ${feedback.type === 'success' ? '#bbf7d0' : '#fecaca'}` }}>
                {feedback.message}
              </div>
            )}

            <button 
              onClick={handleSubmit}
              disabled={isSubmitting || feedback.type === 'success'}
              style={{ padding: '16px', backgroundColor: theme.primary, border: 'none', borderRadius: '12px', color: '#ffffff', fontSize: '18px', fontWeight: '700', cursor: (isSubmitting || feedback.type === 'success') ? 'not-allowed' : 'pointer', opacity: (isSubmitting || feedback.type === 'success') ? 0.7 : 1, boxShadow: `0 4px 12px ${theme.primary}40`, width: '100%', maxWidth: '250px' }}
            >
              {isSubmitting ? 'Guardando...' : 'Guardar'}
            </button>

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

export default VetSanitationRecord;