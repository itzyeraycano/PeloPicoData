import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetFarmDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };
  
  const [farmData, setFarmData] = useState(null);
  const [ownerData, setOwnerData] = useState(null);
  const [sanitations, setSanitations] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const farmResponse = await fetch(`https://bitian.com.ar:27000/Farms/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (farmResponse.ok) {
          const data = await farmResponse.json();
          setFarmData(data);
        }

        const ownerResponse = await fetch(`https://bitian.com.ar:27000/Users/farm/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (ownerResponse.ok) {
          const oData = await ownerResponse.json();
          const parsedOwner = Array.isArray(oData) ? oData[0] : (oData.$values ? oData.$values[0] : oData);
          setOwnerData(parsedOwner);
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
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, token, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'Inválida' : `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
  };

const handleFileUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  setIsUploading(true);
  setUploadError('');

  const formData = new FormData();
  formData.append('file', file);

  let veterinarianId = user?.id || user?.Id;

  if (!veterinarianId && token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
      const decoded = JSON.parse(jsonPayload);
      
      veterinarianId = decoded.id || 
                       decoded.Id || 
                       decoded.nameid || 
                       decoded.NameIdentifier || 
                       decoded.sub ||
                       decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
    } catch (err) {
    }
  }

  if (!veterinarianId) {
    setUploadError('No se pudo identificar la sesión del veterinario.');
    setIsUploading(false);
    return;
  }

  const uploadUrl = `https://bitian.com.ar:27000/SanitationCampaigns/import/${id}/${veterinarianId}`;

  try {
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (response.ok) {
      const parsedData = await response.json();
      navigate(`/vets/farm/holdings/${id}/add-sanitation`, { state: { parsedData } });
    } else {
      try {
        const errorData = await response.json();
        
        if (errorData && errorData.error) {
          setUploadError(errorData.error); 
        } 
        else {
          setUploadError('Hubo un problema al procesar el archivo.');
        }
      } catch (e) {
        setUploadError('Hubo un problema al procesar el archivo.');
      }
    }
  } catch (error) {
    setUploadError('Error de conexión al intentar subir el archivo.');
  } finally {
    setIsUploading(false);
    e.target.value = null;
  }
};

  if (isLoading || !farmData) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando explotación...</h2>
      </div>
    );
  }

  const ownerName = ownerData?.name || ownerData?.Name || farmData?.userName || farmData?.UserName || 'Desconocido';
  const ownerPhone = ownerData?.phone || ownerData?.Phone || 'No registrado';
  const ownerAddress = ownerData?.address || ownerData?.Address || 'No registrada';

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '700px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            onClick={() => navigate('/vets/farm')} 
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#0f172a' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </button>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Módulo Ganadero</h1>
        </div>

        <div style={{ padding: '24px' }}>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', padding: '24px', border: '2px solid #e2e8f0', borderRadius: '16px', marginBottom: '32px', backgroundColor: '#f8fafc' }}>
            <div style={{ width: '100%', textParagraph: 'center', textAlign: 'center' }}>
              <h2 style={{ margin: '0 0 12px 0', fontSize: '28px', fontWeight: '800', color: theme.primary, wordBreak: 'break-word' }}>{farmData.name || farmData.Name}</h2>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', fontSize: '15px', color: '#475569', fontWeight: '600' }}>
                <span><strong>REGA:</strong> {farmData.regaCode || farmData.RegaCode || 'N/A'}</span>
                <span><strong>Especie:</strong> {farmData.species || farmData.Species || 'N/A'}</span>
              </div>
            </div>
            
            <div style={{ width: '100%', height: '1px', backgroundColor: '#e2e8f0', margin: '8px 0' }}></div>
            
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', padding: '16px 0', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', flexShrink: 0 }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{ownerName}</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <img src="/assets/icons/phone.png" alt="" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                    {ownerPhone}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <img src="/assets/icons/address.png" alt="" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                    {ownerAddress}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '16px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>
              Histórico Saneamientos
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sanitations.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>No hay saneamientos registrados.</p>
              ) : (
                sanitations.map(sanitation => (
                  <div key={sanitation.id || sanitation.Id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: theme.primary }}>{formatDate(sanitation.displayDate)}</span>
                      <span style={{ fontSize: '16px', color: '#0f172a', fontWeight: '700' }}>{sanitation.campaignType || sanitation.CampaignType || 'Campaña Oficial'}</span>
                    </div>
                    <button 
                      onClick={() => navigate(`/vets/sanitations/${sanitation.id || sanitation.Id}`)}
                      style={{ padding: '8px 16px', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', fontWeight: '600', color: '#475569', cursor: 'pointer' }}
                    >
                      Ver Detalles
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '16px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>
              Histórico Tratamientos
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {treatments.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>No hay tratamientos registrados.</p>
              ) : (
                treatments.map(treatment => (
                  <div key={treatment.id || treatment.Id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: theme.primary }}>{formatDate(treatment.displayDate)}</span>
                      <span style={{ fontSize: '16px', color: '#0f172a', fontWeight: '700' }}>{treatment.disease || treatment.Disease || treatment.diagnosis || treatment.Diagnosis || treatment.medication || treatment.Medication || 'Tratamiento Veterinario'}</span>
                    </div>
                    <button 
                      onClick={() => navigate(`/vets/treatments/${treatment.id || treatment.Id}`)}
                      style={{ padding: '8px 16px', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', fontWeight: '600', color: '#475569', cursor: 'pointer' }}
                    >
                      Ver Detalles
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <button 
              onClick={() => navigate(`/vets/farm/holdings/${id}/add-treatment`)}
              style={{ width: '100%', padding: '16px', backgroundColor: 'transparent', border: `2px solid ${theme.primary}`, borderRadius: '12px', color: theme.primary, fontSize: '16px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = theme.primary; e.currentTarget.style.color = '#ffffff'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = theme.primary; }}
            >
              <span style={{ fontSize: '20px', lineHeight: 0 }}>+</span> Añadir Tratamiento
            </button>

            {uploadError && <p style={{ color: '#b91c1c', fontSize: '14px', textAlign: 'center', margin: '0' }}>{uploadError}</p>}

            <label 
              style={{ width: '100%', padding: '16px', backgroundColor: isUploading ? '#f1f5f9' : '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '12px', color: '#475569', fontSize: '16px', fontWeight: '600', cursor: isUploading ? 'not-allowed' : 'pointer', transition: 'all 0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', boxSizing: 'border-box', opacity: isUploading ? 0.7 : 1 }}
              onMouseOver={(e) => { if(!isUploading) { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; } }}
              onMouseOut={(e) => { if(!isUploading) { e.currentTarget.style.backgroundColor = '#f8fafc'; e.currentTarget.style.borderColor = '#cbd5e1'; } }}
            >
              {isUploading ? 'Procesando archivo...' : 'Importar Saneamiento (Excel)'}
              {!isUploading && (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
              )}
              <input type="file" accept=".csv, .xlsx, .xls" style={{ display: 'none' }} onChange={handleFileUpload} disabled={isUploading} />
            </label>
          </div>

        </div>
      </div>
    </div>
  );
}

export default VetFarmDetails;