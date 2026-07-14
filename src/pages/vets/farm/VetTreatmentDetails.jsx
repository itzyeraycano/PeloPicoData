import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetTreatmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };
  
  const [treatment, setTreatment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const handleShareLink = (shareToken, type) => {
      if (!shareToken) {
        alert('No se ha encontrado un token de compartición para este registro.');
        return;
      }

      const shareableUrl = `${window.location.origin}/shared/${type}/${shareToken}`;
      
      navigator.clipboard.writeText(shareableUrl).then(() => {
        alert('Enlace de compartición copiado al portapapeles. Ya puedes enviárselo al ganadero.');
      }).catch(() => {
        alert('No se pudo copiar el enlace automáticamente.');
      });
    };

    const fetchDetails = async () => {
      try {
        const response = await fetch(`https://bitian.com.ar:27000/FarmTreatments/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setTreatment(data);
        }
      } catch (error) {
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [id, token, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'Inválida' : `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
  };

  if (isLoading || !treatment) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando tratamiento...</h2>
      </div>
    );
  }
console.log("Datos completos del tratamiento:", treatment);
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
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Detalle Tratamiento</h1>
        </div>

        <div style={{ padding: '32px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Fecha</div>
              <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '600' }}>{formatDate(treatment.date || treatment.Date)}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Crotal</div>
              <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '600' }}>{treatment.crotal || 'No especificado'}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Medicamento</div>
              <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '600' }}>{treatment.medication || treatment.Medication || 'N/A'}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Observaciones</div>
              <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '600', whiteSpace: 'pre-wrap' }}>{treatment.observations || treatment.Observations || 'Sin observaciones'}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Tiempo de espera</div>
              <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '600' }}>{treatment.waitTimeDays || treatment.WaitTimeDays || 0} días</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
              <button 
                onClick={() => handleShareLink(treatment.shareToken || treatment.ShareToken, 'treatment')}
                style={{ 
                  width: '100%',
                  maxWidth: '300px',
                  padding: '16px', 
                  backgroundColor: theme.primary, 
                  color: '#ffffff', 
                  border: 'none', 
                  borderRadius: '12px', 
                  cursor: 'pointer', 
                  fontWeight: '700',
                  fontSize: '16px',
                  boxShadow: `0 4px 12px ${theme.primary}40`,
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                Compartir con Ganadero
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default VetTreatmentDetails;