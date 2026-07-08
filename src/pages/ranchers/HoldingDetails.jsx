import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import '../../styles.css';

function HoldingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Rancher;

  const [holding, setHolding] = useState(null);
  const [sanitations, setSanitations] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchHoldingData = async () => {
      try {
        const farmResponse = await fetch(`https://bitian.com.ar:27000/Farms/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (farmResponse.ok) {
          const farmData = await farmResponse.json();
          setHolding(farmData);
        }

        const visitsResponse = await fetch(`https://bitian.com.ar:27000/FarmVisits/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        let fetchedSanitations = [];
        let fetchedTreatments = [];
        
        if (visitsResponse.ok) {
          const visitsData = await visitsResponse.json();
          const visits = Array.isArray(visitsData) ? visitsData : (visitsData.$values || []);

          for (const visit of visits) {
            const visitId = visit.id || visit.Id;
            
            const sanResponse = await fetch(`https://bitian.com.ar:27000/SanitationCampaigns/visit/${visitId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });

            if (sanResponse.ok) {
              const sanData = await sanResponse.json();
              const campaigns = Array.isArray(sanData) ? sanData : (sanData.$values ? sanData.$values : [sanData]);
              
              const campaignsWithDate = campaigns.map(c => ({
                ...c,
                displayDate: visit.visitDate || visit.VisitDate || visit.dateTime || visit.DateTime || c.date || c.Date
              }));

              fetchedSanitations = [...fetchedSanitations, ...campaignsWithDate];
            }

            const treatResponse = await fetch(`https://bitian.com.ar:27000/FarmTreatments/visit/${visitId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });

            if (treatResponse.ok) {
              const treatData = await treatResponse.json();
              const visitTreatments = Array.isArray(treatData) ? treatData : (treatData.$values ? treatData.$values : [treatData]);

              const treatmentsWithDate = visitTreatments.map(t => ({
                ...t,
                displayDate: visit.visitDate || visit.VisitDate || visit.dateTime || visit.DateTime || t.date || t.Date
              }));

              fetchedTreatments = [...fetchedTreatments, ...treatmentsWithDate];
            }
          }
        }

        fetchedSanitations.sort((a, b) => new Date(b.displayDate) - new Date(a.displayDate));
        setSanitations(fetchedSanitations);

        fetchedTreatments.sort((a, b) => new Date(b.displayDate) - new Date(a.displayDate));
        setTreatments(fetchedTreatments);

      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHoldingData();
  }, [id, token, navigate]);

  if (isLoading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando explotación...</h2>
      </div>
    );
  }

  if (!holding) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <h2>No se encontró la explotación</h2>
        <button className="btn-primary" onClick={() => navigate('/ranchers/dashboard')} style={{ backgroundColor: theme.primary, marginTop: '20px' }}>Volver</button>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.96), rgba(255,255,255,0.96)), url(${theme.bgImage})`, padding: '20px', display: 'flex', justifyContent: 'center' }}>
      <div className="section-card" style={{ maxWidth: '600px', width: '100%', padding: '30px', position: 'relative' }}>
        
        <button className="btn-outline" onClick={() => navigate('/ranchers/dashboard')} style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', border: 'none' }}>
          <img src="/assets/icons/back.png" alt="" style={{ width: '14px', height: '14px' }} />
          Volver al inicio
        </button>

        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ color: '#0f172a', margin: '0 0 15px 0' }}>Detalles de Explotación</h1>
          <h2 style={{ color: theme.primary, margin: '0 0 10px 0', fontSize: '22px' }}>{holding.name || holding.Name}</h2>
          <p style={{ margin: '5px 0', color: '#475569' }}><strong>REGA:</strong> {holding.regaCode || holding.RegaCode || holding.rega || holding.Rega}</p>
          <p style={{ margin: '5px 0', color: '#475569' }}><strong>Especie:</strong> {holding.species || holding.Species}</p>
        </div>

        <h3 style={{ fontSize: '18px', borderBottom: `2px solid ${theme.primary}`, paddingBottom: '10px', marginBottom: '20px' }}>Saneamientos</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
          {sanitations.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '14px' }}>No hay saneamientos registrados.</p>
          ) : (
            sanitations.map(san => {
              const sanDate = new Date(san.displayDate);
              const formattedDate = isNaN(sanDate.getTime()) ? 'Fecha desconocida' : `${sanDate.toLocaleDateString()} - ${sanDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
              
              return (
                <div key={san.id || san.Id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '4px', wordBreak: 'break-word' }}>
                      {san.campaignType || san.CampaignType || 'Campaña Oficial'}
                    </div>
                    <div style={{ fontSize: '13px', color: '#64748b', wordBreak: 'break-word' }}>{formattedDate}</div>
                  </div>
                  <button 
                    className="btn-outline" 
                    onClick={() => navigate(`/ranchers/sanitations/${san.id || san.Id}`)}
                    style={{ flexShrink: 0, marginTop: '2px' }}
                  >
                    Ver Detalles
                  </button>
                </div>
              );
            })
          )}
        </div>

        <h3 style={{ fontSize: '18px', borderBottom: `2px solid ${theme.primary}`, paddingBottom: '10px', marginBottom: '20px' }}>Tratamientos</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {treatments.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '14px' }}>No hay tratamientos registrados.</p>
          ) : (
            treatments.map(treat => {
              const treatDate = new Date(treat.displayDate);
              const formattedDate = isNaN(treatDate.getTime()) ? 'Fecha desconocida' : `${treatDate.toLocaleDateString()} - ${treatDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
              const treatName = treat.disease || treat.Disease || treat.diagnosis || treat.Diagnosis || treat.medication || treat.Medication || 'Tratamiento Veterinario';

              return (
                <div key={treat.id || treat.Id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '4px', wordBreak: 'break-word' }}>{treatName}</div>
                    <div style={{ fontSize: '13px', color: '#64748b', wordBreak: 'break-word' }}>{formattedDate}</div>
                  </div>
                  <button 
                    className="btn-outline" 
                    onClick={() => navigate(`/ranchers/treatments/${treat.id || treat.Id}`)}
                    style={{ flexShrink: 0, marginTop: '2px' }}
                  >
                    Ver Detalles
                  </button>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}

export default HoldingDetails;