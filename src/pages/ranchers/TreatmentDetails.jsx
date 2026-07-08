import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import '../../styles.css';

function TreatmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Rancher;
  
  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchTreatmentDetails = async () => {
      try {
        const response = await fetch(`https://bitian.com.ar:27000/FarmTreatments/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setDetails(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTreatmentDetails();
  }, [id, token, navigate]);

  if (isLoading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2>Cargando detalles...</h2>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <h2>No se encontraron detalles del tratamiento</h2>
        <button className="btn-primary" onClick={() => navigate(-1)} style={{ backgroundColor: theme.primary, marginTop: '20px' }}>Volver</button>
      </div>
    );
  }

  const rawDate = details.visitDate || details.VisitDate;
  const formattedDate = (rawDate && rawDate !== '0001-01-01T00:00:00') ? new Date(rawDate).toLocaleDateString() : 'Fecha no especificada';
  
  const earTag = details.earTagNumber || details.EarTagNumber || 'No especificado';
  const dose = details.dose || details.Dose || 'No especificada';
  const withdrawalDays = details.withdrawalPeriodDays !== undefined ? details.withdrawalPeriodDays : (details.WithdrawalPeriodDays !== undefined ? details.WithdrawalPeriodDays : 'No especificado');
  const medication = details.medication || details.Medication || 'No especificada';

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, padding: '20px', display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center' }}>
      
      <div className="section-card" style={{ padding: '30px', paddingBottom: '40px', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: '500px', backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        
        <button className="btn-outline" onClick={() => navigate(-1)} style={{ alignSelf: 'flex-start', border: 'none', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 0' }}>
          <img src="/assets/icons/back.png" alt="" style={{ width: '16px', height: '16px', opacity: 0.7 }} />
          Volver
        </button>

        <h1 style={{ marginTop: '20px', marginBottom: '35px', textAlign: 'center', color: '#0f172a', fontSize: '24px', fontWeight: '700' }}>
          Detalles de Tratamiento
        </h1>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', width: '100%', marginBottom: '40px' }}>
          <p style={{ fontSize: '16px', margin: 0, color: '#64748b' }}>
            Fecha: <span style={{ color: '#0f172a', fontWeight: '600' }}>{formattedDate}</span>
          </p>
          <p style={{ fontSize: '16px', margin: 0, color: '#64748b', textAlign: 'center', wordBreak: 'break-word' }}>
            Medicación: <span style={{ color: '#0f172a', fontWeight: '600' }}>{medication}</span>
          </p>
        </div>

        <h2 style={{ fontSize: '18px', color: '#0f172a', marginBottom: '20px', textAlign: 'center', width: '100%', fontWeight: '600' }}>
          Información de la Aplicación
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <span style={{ fontSize: '15px', color: '#64748b' }}>Crotal</span>
            <span style={{ fontSize: '15px', color: '#0f172a', fontWeight: '600' }}>{earTag}</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <span style={{ fontSize: '15px', color: '#64748b' }}>Dosis aplicada</span>
            <span style={{ fontSize: '15px', color: '#0f172a', fontWeight: '600' }}>{dose}</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '15px', color: '#64748b' }}>Tiempo de espera</span>
            <span style={{ fontSize: '15px', color: '#0f172a', fontWeight: '600' }}>
              {withdrawalDays} {withdrawalDays !== 'No especificado' ? 'días' : ''}
            </span>
          </div>

        </div>

      </div>

      <button 
        className="btn-outline" 
        onClick={() => navigate('/ranchers/dashboard')}
        style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '8px', border: 'none', background: 'transparent', color: '#475569', fontSize: '15px', fontWeight: '600' }}
      >
        <img src="/assets/icons/home.png" alt="" style={{ width: '20px', height: '20px', opacity: 0.7 }} />
        Volver al inicio
      </button>

    </div>
  );
}

export default TreatmentDetails;