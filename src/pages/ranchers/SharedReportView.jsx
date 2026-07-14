import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import '../../styles.css';

function SharedReportView() {
  const { recordType, token } = useParams();
  const [reportData, setReportData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSharedReport = async () => {
      try {
        const endpoint = recordType === 'treatment' 
          ? `https://bitian.com.ar:27000/FarmTreatments/shared/${token}`
          : `https://bitian.com.ar:27000/SanitationCampaigns/shared/${token}`;

        const response = await fetch(endpoint);
        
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
  }, [recordType, token]);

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

  const isTreatment = recordType === 'treatment';
  const visitDate = reportData?.visitDate || reportData?.VisitDate;

  return (
    <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '600px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        
        <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f1f5f9', textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>
            {isTreatment ? 'Reporte Oficial de Tratamiento' : 'Reporte Oficial de Saneamiento'}
          </h1>
        </div>

        <div style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '18px', color: '#334155' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <strong>Fecha de Visita:</strong> 
            <span>{visitDate ? new Date(visitDate).toLocaleDateString() : 'No disponible'}</span>
          </div>

          {!isTreatment ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                <strong>Campaña:</strong> 
                <span>{reportData?.campaignType || reportData?.CampaignType || 'Saneamiento General'}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                <strong>Resultado Global:</strong> 
                <span style={{ color: (reportData?.overallResult || reportData?.OverallResult) === 'Positivo' ? '#b91c1c' : '#15803d', fontWeight: '800' }}>
                  {(reportData?.overallResult || reportData?.OverallResult) === 'Positivo' ? 'Positivo' : 'Negativo'}
                </span>
              </div>

              <div style={{ marginTop: '16px' }}>
                <strong style={{ display: 'block', marginBottom: '8px' }}>Animales Positivos Detectados:</strong>
                {(reportData?.positiveAnimals || reportData?.PositiveAnimals || []).length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {(reportData?.positiveAnimals || reportData?.PositiveAnimals).map((crotal, index) => (
                      <span key={index} style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '4px 12px', borderRadius: '9999px', fontWeight: 'bold', fontSize: '16px' }}>
                        {crotal}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span style={{ color: '#15803d', fontWeight: 'bold' }}>Ningún positivo detectado.</span>
                )}
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                <strong>Crotal Tratado:</strong> 
                <span style={{ fontWeight: '800', color: '#0ea5e9' }}>
                  {reportData?.earTagNumber || reportData?.EarTagNumber}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                <strong>Medicamento:</strong> 
                <span>{reportData?.medication || reportData?.Medication}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                <strong>Dosis:</strong> 
                <span>{reportData?.dose || reportData?.Dose}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                <strong>Tiempo de Espera:</strong> 
                <span style={{ color: (reportData?.withdrawalPeriodDays || reportData?.WithdrawalPeriodDays) > 0 ? '#b91c1c' : '#15803d', fontWeight: 'bold' }}>
                  {reportData?.withdrawalPeriodDays || reportData?.WithdrawalPeriodDays} días
                </span>
              </div>

              <div style={{ marginTop: '16px' }}>
                <strong style={{ display: 'block', marginBottom: '8px' }}>Observaciones Veterinarias:</strong>
                <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', fontStyle: 'italic' }}>
                  {reportData?.observations || reportData?.Observations || 'Sin observaciones.'}
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

export default SharedReportView;