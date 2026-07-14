import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import '../../styles.css';

function SharedSanitationView() {
  const { token } = useParams();
  const [reportData, setReportData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSharedReport = async () => {
      try {
        const response = await fetch(`https://bitian.com.ar:27000/SanitationCampaigns/shared/${token}`);
        
        if (!response.ok) {
          throw new Error('El enlace del reporte no es válido o ha expirado.');
        }

        const data = await response.json();
        setReportData(data);
      } catch (error) {
        setErrorMessage('El reporte solicitado no está disponible o el enlace es incorrecto.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSharedReport();
  }, [token]);

  if (isLoading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <h2>Cargando reporte ganadero...</h2>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
        <div style={{ padding: '24px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', borderRadius: '12px', color: '#b91c1c', fontWeight: 'bold', textAlign: 'center' }}>
          {errorMessage}
        </div>
      </div>
    );
  }

  const positiveAnimals = reportData?.positiveAnimals || reportData?.PositiveAnimals || [];
  const campaignType = reportData?.campaignType || reportData?.CampaignType || 'Saneamiento General';
  const overallResult = reportData?.overallResult || reportData?.OverallResult || 'Negativo';
  const visitDate = reportData?.visitDate || reportData?.VisitDate;

  return (
    <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '600px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        
        <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f1f5f9', textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Reporte Oficial de Saneamiento</h1>
        </div>

        <div style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '18px', color: '#334155' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <strong>Campaña:</strong> 
            <span>{campaignType}</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <strong>Resultado Global:</strong> 
            <span style={{ color: overallResult === 'Positivo' ? '#b91c1c' : '#15803d', fontWeight: '800' }}>
              {overallResult === 'Positivo' ? 'Positivo' : 'Negativo'}
            </span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <strong>Fecha de Visita:</strong> 
            <span>{visitDate ? new Date(visitDate).toLocaleDateString() : 'No disponible'}</span>
          </div>

          <div style={{ marginTop: '16px' }}>
            <strong style={{ display: 'block', marginBottom: '8px' }}>Animales Positivos Detectados:</strong>
            {positiveAnimals.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {positiveAnimals.map((crotal, index) => (
                  <span key={index} style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '4px 12px', borderRadius: '9999px', fontWeight: 'bold', fontSize: '16px' }}>
                    {crotal}
                  </span>
                ))}
              </div>
            ) : (
              <span style={{ color: '#15803d', fontWeight: 'bold' }}>Ningún positivo detectado.</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default SharedSanitationView;