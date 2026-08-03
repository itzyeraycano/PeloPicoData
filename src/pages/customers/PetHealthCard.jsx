import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import { localDatabase } from '../../db';
import '../../styles.css';

function PetHealthCard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Customer || { primary: '#ea580c', bgImage: '/assets/bgs/client-bg.jpg' };

  const petAvatars = {
    "b1b2c3d4-e5f6-4a1b-8c9d-0123456789ab": "/images/luna.png",
    "c1b2c3d4-e5f6-4a1b-8c9d-0123456789ab": "/images/bella.png"
  };

  const [petData, setPetData] = useState(null);
  const [clinicalHistory, setClinicalHistory] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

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
    if (token === undefined) {
      return;
    }

    if (!token) {
      navigate('/login');
      return;
    }

    const loadFromLocalDatabase = async () => {
      try {
        const allPets = await localDatabase.Pets.toArray();
        const localPet = allPets.find(p => String(p.Id || p.id).toLowerCase() === String(id).toLowerCase());
        
        if (localPet) {
          setPetData(localPet);
        }
        
        const allRecords = await localDatabase.MedicalRecords.toArray();
        const recordsResult = allRecords.filter(r => String(r.PetId || r.petId).toLowerCase() === String(id).toLowerCase());

        const treatmentsResult = await localDatabase.ClinicTreatments.toArray();

        const clinicalWithTreatments = recordsResult.map(record => {
          const recordId = String(record.Id || record.id).toLowerCase();
          
          const relatedTreatments = treatmentsResult.filter(t => {
            const treatmentRecordId = String(t.MedicalRecordId || t.medicalRecordId || '').toLowerCase();
            return treatmentRecordId === recordId;
          });

          return {
            ...record,
            treatments: relatedTreatments
          };
        });

        setClinicalHistory(clinicalWithTreatments);

        const allVaccines = await localDatabase.PetVaccines.toArray();
        const vaccinesResult = allVaccines.filter(v => String(v.PetId || v.petId).toLowerCase() === String(id).toLowerCase());
        setVaccines(vaccinesResult);
      } catch (error) {
        console.error(error);
      }
    };

    const fetchPetDetailsAndRecords = async () => {
      setIsLoading(true);

      if (isOffline) {
        await loadFromLocalDatabase();
        setIsLoading(false);
        return;
      }

      try {
        const petResponse = await fetch(`https://bitian.com.ar:27000/Pets/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!petResponse.ok) throw new Error();

        const petResult = await petResponse.json();
        const normalizedPet = { ...petResult, Id: petResult.Id || petResult.id || id };
        
        setPetData(normalizedPet);
        
        try {
          await localDatabase.Pets.put(normalizedPet);
        } catch (error) {
          console.error(error);
        }

        const recordsResponse = await fetch(`https://bitian.com.ar:27000/MedicalRecords/pet/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        let recordsResult = [];
        if (recordsResponse.ok) {
          const res = await recordsResponse.json();
          const rawRecords = Array.isArray(res) ? res : (res.$values || []);
          
          recordsResult = rawRecords.map(r => ({
            ...r,
            Id: r.Id || r.id,
            PetId: id 
          }));

          if (recordsResult.length > 0) {
            try {
              await localDatabase.MedicalRecords.bulkPut(recordsResult);
            } catch (error) {
              console.error(error);
            }
          }
        }

        const treatmentsResponse = await fetch(`https://bitian.com.ar:27000/Treatments/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        let treatmentsResult = [];
        if (treatmentsResponse.ok) {
          const res = await treatmentsResponse.json();
          const rawTreatments = Array.isArray(res) ? res : (res.$values || []);
          
          treatmentsResult = rawTreatments.map(t => ({
            ...t,
            Id: t.Id || t.id,
            MedicalRecordId: t.MedicalRecordId || t.medicalRecordId
          }));

          if (treatmentsResult.length > 0) {
            try {
              await localDatabase.ClinicTreatments.bulkPut(treatmentsResult);
            } catch (error) {
              console.error(error);
            }
          }
        }

        const clinicalWithTreatments = recordsResult.map(record => {
          const recordId = String(record.Id || record.id).toLowerCase();
          const relatedTreatments = treatmentsResult.filter(t => {
            const treatmentRecordId = String(t.MedicalRecordId || t.medicalRecordId || '').toLowerCase();
            return treatmentRecordId === recordId;
          });

          return { ...record, treatments: relatedTreatments };
        });

        setClinicalHistory(clinicalWithTreatments);

        const vaccinesResponse = await fetch(`https://bitian.com.ar:27000/MedicalRecords/vaccines/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (vaccinesResponse.ok) {
          const res = await vaccinesResponse.json();
          const rawVaccines = Array.isArray(res) ? res : (res.$values || []);
          
          const vaccinesResult = rawVaccines.map(v => ({
            ...v,
            Id: v.Id || v.id,
            PetId: id 
          }));

          setVaccines(vaccinesResult);
          
          if (vaccinesResult.length > 0) {
            try {
              await localDatabase.PetVaccines.bulkPut(vaccinesResult);
            } catch (error) {
              console.error(error);
            }
          }
        }

      } catch (error) {
        setIsOffline(true);
        await loadFromLocalDatabase();
      } finally {
        setIsLoading(false);
      }
    };

    fetchPetDetailsAndRecords();
  }, [id, token, navigate, isOffline]);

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

  if (isLoading) {
    return (
      <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando cartilla...</h2>
      </div>
    );
  }

  if (!petData) {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc', padding: '20px' }}>
        <div style={{ backgroundColor: '#ef4444', color: '#ffffff', padding: '16px', borderRadius: '12px', textAlign: 'center', maxWidth: '400px', marginBottom: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 'bold' }}>Sin conexión</h3>
          <p style={{ margin: 0, fontSize: '14px' }}>Los datos de esta mascota no se guardaron en tu dispositivo. Conéctate a internet para ver su cartilla.</p>
        </div>
        <button 
          onClick={() => navigate(-1)} 
          style={{ padding: '12px 24px', borderRadius: '8px', backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}
        >
          Volver atrás
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '700px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {isOffline && (
          <div style={{ backgroundColor: '#ef4444', color: '#ffffff', padding: '12px', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>
            Estás trabajando sin conexión. Visualizando información guardada en tu dispositivo.
          </div>
        )}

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
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Mi Mascota</h1>
        </div>

        <div style={{ padding: '24px' }}>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', padding: '24px', border: '2px solid #e2e8f0', borderRadius: '16px', marginBottom: '32px' }}>
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
              <img 
                src={petAvatars[String(id).toLowerCase()] || '/assets/images/default.png'} 
                alt="" 
                style={{ width: '120px', height: '120px', borderRadius: '16px', objectFit: 'cover', backgroundColor: '#f1f5f9' }} 
                onError={(e) => { e.target.src = '/assets/images/default.png'; }}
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
          </div>

          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '16px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>
              Historial clínico
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {clinicalHistory.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                  No hay historial clínico registrado.
                </p>
              ) : (
                clinicalHistory.map(record => (
                  <div key={record.Id || record.id} style={{ display: 'flex', flexDirection: 'column', padding: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: theme.primary, marginBottom: '6px' }}>
                      {formatDate(record.recordDate || record.RecordDate || record.date || record.Date)}
                    </span>
                    <span style={{ fontSize: '16px', color: '#0f172a', fontWeight: '700', wordBreak: 'break-word', marginBottom: '8px' }}>
                      {record.diagnosis || record.Diagnosis || 'Sin especificar'}
                    </span>
                    
                    {(!record.treatments || record.treatments.length === 0) ? (
                      <div style={{ fontSize: '14px', color: '#64748b' }}>Sin tratamientos asociados</div>
                    ) : (
                      record.treatments.map((t, index) => (
                        <div key={t.Id || t.id || index} style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0', fontSize: '14px' }}>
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
                <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '20px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                  No hay vacunas registradas.
                </p>
              ) : (
                vaccines.map(vaccine => (
                  <div key={vaccine.Id || vaccine.id} style={{ display: 'flex', flexDirection: 'column', padding: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: theme.primary, marginBottom: '6px' }}>
                      {formatDate(vaccine.recordDate || vaccine.RecordDate || vaccine.date || vaccine.Date)}
                    </span>
                    <span style={{ fontSize: '16px', color: '#0f172a', fontWeight: '700', wordBreak: 'break-word', marginBottom: '8px' }}>
                      {vaccine.vaccineName || vaccine.VaccineName || vaccine.diagnosis || vaccine.Diagnosis || 'Sin especificar'}
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', fontSize: '14px', color: '#64748b' }}>
                      <span><strong>Lote:</strong> {vaccine.batchNumber || vaccine.BatchNumber || 'N/A'}</span>
                      <span><strong>Próxima dosis:</strong> {formatDate(vaccine.nextDoseDate || vaccine.NextDoseDate)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
            <button 
              onClick={() => navigate('/customers/dashboard')}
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

export default PetHealthCard;