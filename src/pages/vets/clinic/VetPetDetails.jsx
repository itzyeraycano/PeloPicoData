import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetPetDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };
  
  const [petData, setPetData] = useState(null);
  const [ownerData, setOwnerData] = useState(null);
  const [clinicalHistory, setClinicalHistory] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const petResponse = await fetch(`https://bitian.com.ar:27000/Pets/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (petResponse.ok) {
          const data = await petResponse.json();
          setPetData(data);
        }

        const ownerResponse = await fetch(`https://bitian.com.ar:27000/Users/pet/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (ownerResponse.ok) {
          const oData = await ownerResponse.json();
          const parsedOwner = Array.isArray(oData) ? oData[0] : (oData.$values ? oData.$values[0] : oData);
          setOwnerData(parsedOwner);
        }

        const recordsResponse = await fetch(`https://bitian.com.ar:27000/MedicalRecords/pet/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        let recordsResult = [];
        if (recordsResponse.ok) {
          const res = await recordsResponse.json();
          recordsResult = Array.isArray(res) ? res : (res.$values || []);
        }

        const treatmentsResponse = await fetch(`https://bitian.com.ar:27000/Treatments/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        let treatmentsResult = [];
        if (treatmentsResponse.ok) {
          const res = await treatmentsResponse.json();
          treatmentsResult = Array.isArray(res) ? res : (res.$values || []);
        }

        const clinicalWithTreatments = recordsResult.map(record => {
          const recordId = String(record.id || record.Id || '').toLowerCase();
          
          const relatedTreatments = treatmentsResult.filter(t => {
            const treatmentRecordId = String(t.medicalRecordId || t.MedicalRecordId || t.medicalrecordid || '').toLowerCase();
            return treatmentRecordId === recordId;
          });

          return {
            ...record,
            treatments: relatedTreatments
          };
        });

        setClinicalHistory(clinicalWithTreatments);

        const vaccinesResponse = await fetch(`https://bitian.com.ar:27000/MedicalRecords/vaccines/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (vaccinesResponse.ok) {
          const res = await vaccinesResponse.json();
          setVaccines(Array.isArray(res) ? res : (res.$values || []));
        }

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
    return isNaN(date.getTime()) ? 'Inválida' : date.toLocaleDateString();
  };

  const calculateAge = (birthDateString) => {
    if (!birthDateString) return 'Desconocida';
    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return 'Desconocida';
    
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return `${age} años`;
  };

  if (isLoading || !petData) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando información...</h2>
      </div>
    );
  }

  const ownerName = ownerData?.name || ownerData?.Name || 'Desconocido';
  const ownerPhone = ownerData?.phone || ownerData?.Phone || 'No registrado';
  const ownerAddress = ownerData?.address || ownerData?.Address || 'No registrada';

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '700px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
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
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Módulo Clínico</h1>
        </div>

        <div style={{ padding: '24px' }}>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', padding: '24px', border: '2px solid #e2e8f0', borderRadius: '16px', marginBottom: '32px' }}>
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
              <img 
                src={petData.imageUrl || petData.ImageUrl || '/assets/icons/default-pet.png'} 
                alt="" 
                style={{ width: '120px', height: '120px', borderRadius: '16px', objectFit: 'cover', backgroundColor: '#f1f5f9' }} 
              />
              <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Cartilla Digital</div>
                <h2 style={{ margin: '0 0 16px 0', fontSize: '32px', fontWeight: '800', color: theme.primary, wordBreak: 'break-word' }}>{petData.name || petData.Name}</h2>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '16px', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src="/assets/icons/species.png" alt="" style={{ width: '24px', height: '24px', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', opacity: 0.9, fontWeight: '600', color: '#64748b' }}>Especie</span>
                      <span style={{ fontWeight: '700', fontSize: '15px', color: '#0f172a', wordBreak: 'break-word' }}>{petData.species || petData.Species || 'N/A'}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src="/assets/icons/breed.png" alt="" style={{ width: '24px', height: '24px', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', opacity: 0.9, fontWeight: '600', color: '#64748b' }}>Raza</span>
                      <span style={{ fontWeight: '700', fontSize: '15px', color: '#0f172a', wordBreak: 'break-word' }}>{petData.breed || petData.Breed || 'N/A'}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src="/assets/icons/calendar.png" alt="" style={{ width: '24px', height: '24px', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', opacity: 0.9, fontWeight: '600', color: '#64748b' }}>Nacimiento</span>
                      <span style={{ fontWeight: '700', fontSize: '15px', color: '#0f172a', wordBreak: 'break-word' }}>{formatDate(petData.birthDate || petData.BirthDate)}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src="/assets/icons/cake.png" alt="" style={{ width: '24px', height: '24px', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', opacity: 0.9, fontWeight: '600', color: '#64748b' }}>Edad</span>
                      <span style={{ fontWeight: '700', fontSize: '15px', color: '#0f172a', wordBreak: 'break-word' }}>{calculateAge(petData.birthDate || petData.BirthDate)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div style={{ width: '100%', height: '1px', backgroundColor: '#e2e8f0', margin: '8px 0' }}></div>
            
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '16px', padding: '8px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#f1f5f9', flexShrink: 0 }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
              Historial clínico
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {clinicalHistory.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>No hay registros clínicos.</p>
              ) : (
                clinicalHistory.map(record => (
                  <div key={record.id || record.Id} style={{ display: 'flex', flexDirection: 'column', padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: theme.primary, marginBottom: '8px' }}>{formatDate(record.recordDate || record.RecordDate || record.date || record.Date)}</span>
                    <span style={{ fontSize: '16px', color: '#0f172a', fontWeight: '700', wordBreak: 'break-word', marginBottom: '4px' }}>{record.diagnosis || record.Diagnosis || 'Sin especificar'}</span>
                    
                    {(!record.treatments || record.treatments.length === 0) ? (
                      <span style={{ fontSize: '14px', color: '#475569' }}>Sin tratamientos asociados</span>
                    ) : (
                      record.treatments.map((t, index) => (
                        <div key={t.id || t.Id || index} style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0', fontSize: '14px' }}>
                          <div style={{ color: '#0f172a', fontWeight: '600', wordBreak: 'break-word' }}>
                            Tratamiento: {t.medication || t.Medication || 'Sin especificar'}
                          </div>
                          <div style={{ color: '#64748b', wordBreak: 'break-word' }}>
                            Dosis: {t.dose || t.Dose || 'Sin especificar'}
                          </div>
                          {(t.observations || t.Observations) && (
                            <div style={{ color: '#64748b', fontStyle: 'italic', wordBreak: 'break-word', marginTop: '4px' }}>
                              Obs: {t.observations || t.Observations}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '16px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>
              Registro de vacunas
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {vaccines.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>No hay vacunas registradas.</p>
              ) : (
                vaccines.map(vaccine => (
                  <div key={vaccine.id || vaccine.Id} style={{ display: 'flex', flexDirection: 'column', padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: theme.primary, marginBottom: '8px' }}>{formatDate(vaccine.recordDate || vaccine.RecordDate || vaccine.date || vaccine.Date)}</span>
                    <span style={{ fontSize: '16px', color: '#0f172a', fontWeight: '700', wordBreak: 'break-word', marginBottom: '8px' }}>{vaccine.vaccineName || vaccine.VaccineName || vaccine.diagnosis || vaccine.Diagnosis || 'Sin especificar'}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '14px', color: '#475569' }}>
                      <span><strong>Lote:</strong> {vaccine.batchNumber || vaccine.BatchNumber || 'No disponible'}</span>
                      <span><strong>Prox. Dosis:</strong> {formatDate(vaccine.nextDoseDate || vaccine.NextDoseDate)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button 
            onClick={() => navigate(`/vets/clinic/pets/${id}/add-record`)}
            style={{ width: '100%', padding: '16px', backgroundColor: 'transparent', border: `2px solid ${theme.primary}`, borderRadius: '12px', color: theme.primary, fontSize: '18px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = theme.primary; e.currentTarget.style.color = '#ffffff'; }}
            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = theme.primary; }}
          >
            <span style={{ fontSize: '24px', lineHeight: 0 }}>+</span> Añadir Registro
          </button>

        </div>
      </div>
    </div>
  );
}

export default VetPetDetails;