import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetSanitationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };
  
  const [sanitation, setSanitation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchDetails = async () => {
      try {
        const response = await fetch(`https://bitian.com.ar:27000/SanitationCampaigns/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setSanitation(data);
        }
      } catch (error) {
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [id, token, navigate]);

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

  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'Inválida' : `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
  };

  if (isLoading || !sanitation) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando saneamiento...</h2>
      </div>
    );
  }

  const positiveAnimalsList = sanitation.positiveAnimals || sanitation.PositiveAnimals || sanitation.positiveCrotals || sanitation.PositiveCrotals || [];
  const rawResult = sanitation.overallResult || sanitation.OverallResult || sanitation.result || sanitation.Result || '';
  const isPositive = rawResult.toString().toLowerCase() === 'positivo' || positiveAnimalsList.length > 0;

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px', flexDirection: 'column', gap: '20px' }}>
      
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', backgroundColor: '#1e293b', color: '#10b981', padding: '16px', borderRadius: '12px', overflowX: 'auto', fontSize: '14px', border: '2px solid #ef4444' }}>
        <div style={{ color: '#f8fafc', fontWeight: 'bold', marginBottom: '8px' }}>DATOS CRUDOS DEL BACKEND:</div>
        <pre style={{ margin: 0 }}>{JSON.stringify(sanitation, null, 2)}</pre>
      </div>

      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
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
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Detalle Saneamiento</h1>
        </div>

        <div style={{ padding: '32px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Fecha</div>
              <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '600' }}>{formatDate(sanitation.visitDate || sanitation.VisitDate || sanitation.date || sanitation.Date)}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Campaña</div>
              <div style={{ fontSize: '16px', color: '#0f172a', fontWeight: '600' }}>{sanitation.campaignType || sanitation.CampaignType || 'Sin especificar'}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: theme.primary, marginBottom: '4px' }}>Resultado</div>
              <div style={{ 
                fontSize: '16px', 
                color: isPositive ? '#b91c1c' : '#15803d', 
                fontWeight: '800' 
              }}>
                {isPositive ? 'Positivo' : 'Negativo'}
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '12px' }}>Animales Positivos</h3>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                <div style={{ backgroundColor: '#f1f5f9', padding: '12px', fontWeight: '700', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>Crotales</div>
                {positiveAnimalsList.length === 0 ? (
                  <div style={{ padding: '16px', color: '#64748b' }}>No hay animales positivos registrados.</div>
                ) : (
                  positiveAnimalsList.map((crotal, index) => (
                    <div key={index} style={{ padding: '12px', borderBottom: index !== positiveAnimalsList.length - 1 ? '1px solid #e2e8f0' : 'none', backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', fontWeight: '600', color: '#0f172a' }}>
                      {crotal.crotal || crotal.Crotal || crotal}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
              <button 
                onClick={() => handleShareLink(sanitation.shareToken || sanitation.ShareToken, 'sanitation')}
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

export default VetSanitationDetails;