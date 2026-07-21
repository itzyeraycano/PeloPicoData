import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleThemes } from '../../utils/themeData';
import '../../styles.css';

function SanitationDetails() {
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

    const fetchSanitationDetails = async () => {
      try {
        const response = await fetch(`https://bitian.com.ar:27000/SanitationCampaigns/${id}`, {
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

    fetchSanitationDetails();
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
        <h2>No se encontraron detalles del saneamiento</h2>
        <button className="btn-primary" onClick={() => navigate(-1)} style={{ backgroundColor: theme.primary, marginTop: '20px' }}>Volver</button>
      </div>
    );
  }

  const rawDate = details.date || details.visitDate || details.VisitDate || details.campaignDate || details.CampaignDate || details.Date;
  const formattedDate = (rawDate && rawDate !== '0001-01-01T00:00:00') ? new Date(rawDate).toLocaleDateString() : 'Fecha no especificada';
  
  const rawAnimals = details.positiveCrotals || details.PositiveCrotals || details.positiveAnimals || details.PositiveAnimals || details.crotales || details.Crotales || [];
  const positiveList = Array.isArray(rawAnimals) ? rawAnimals : (rawAnimals.$values || []);

  const resultStr = details.result || details.Result || details.overallResult || details.OverallResult || 'Desconocido';
  const isPositive = String(resultStr).toLowerCase().includes('positivo') || positiveList.length > 0;

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.75), rgba(255,255,255,0.75)), url(${theme.bgImage})`, padding: '20px', justifyContent: 'center' }}>
      <div className="section-card details-card">
        
        <button className="btn-outline back-button" onClick={() => navigate(-1)}>
          <img src="/assets/icons/back.png" alt="" className="back-icon" />
          Volver
        </button>

        <h1 className="details-title">Detalles de Saneamiento</h1>
        
        <div className="info-group">
          <p className="info-row"><strong>Fecha:</strong> {formattedDate}</p>
          <p className="info-row"><strong>Campaña:</strong> {details.campaignType || details.CampaignType || details.campaign || details.Campaign || 'Campaña Oficial'}</p>
          <p className="info-row">
            <strong>Resultado Global:</strong> 
            <span className={isPositive ? 'status-positive' : 'status-negative'}>
              {isPositive ? 'Positivo' : 'Negativo'}
            </span>
          </p>
        </div>

        <h3 className="details-subtitle">Animales Positivos</h3>
        
        <div className="simple-list-container">
          <div className="simple-list-header">Crotales</div>
          {positiveList.length === 0 ? (
            <div className="simple-list-row" style={{ color: '#15803d' }}>
              No hay animales positivos registrados.
            </div>
          ) : (
            positiveList.map((animal, index) => {
              const crotal = typeof animal === 'string' ? animal : (animal?.crotal || animal?.Crotal || animal?.id || animal?.Id || 'Desconocido');
              return (
                <div key={index} className="simple-list-row">
                  {crotal}
                </div>
              );
            })
          )}
        </div>
        
      </div>
    </div>
  );
}

export default SanitationDetails;