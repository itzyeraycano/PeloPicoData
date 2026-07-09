import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { roleThemes } from '../../../utils/themeData';
import '../../../styles.css';

function VetAddRecord() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const theme = roleThemes.Vet || { primary: '#0ea5e9', bgImage: '/assets/bgs/vet-bg.jpg' };

  const [recordType, setRecordType] = useState('clinico');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    diagnosis: '',
    medication: '',
    dose: '',
    observations: '',
    vaccineName: '',
    batchNumber: '',
    nextDoseDate: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const currentDate = new Date().toISOString();
      const encodedDiagnosis = encodeURIComponent(formData.diagnosis);
      let endpoint = '';
      let payload = {};

      if (recordType === 'clinico') {
        endpoint = `https://bitian.com.ar:27000/MedicalRecords/${id}/treatment?diagnosis=${encodedDiagnosis}`;
        payload = {
          date: currentDate,
          medication: formData.medication,
          dose: formData.dose,
          observations: formData.observations
        };
      } else {
        endpoint = `https://bitian.com.ar:27000/MedicalRecords/${id}/vaccine?diagnosis=${encodedDiagnosis}`;
        payload = {
          date: currentDate,
          vaccineName: formData.vaccineName,
          batchNumber: formData.batchNumber,
          nextDoseDate: formData.nextDoseDate ? new Date(formData.nextDoseDate).toISOString() : null
        };
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        navigate(`/vets/clinic/pets/${id}`);
      }
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ backgroundImage: `linear-gradient(rgba(248,250,252,0.75), rgba(248,250,252,0.75)), url(${theme.bgImage})`, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: '100vh', padding: '20px' }}>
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
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Añadir Registro</h1>
        </div>

        <div style={{ padding: '32px 24px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Tipo de Registro</label>
              <select 
                value={recordType}
                onChange={(e) => setRecordType(e.target.value)}
                style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, appearance: 'none', backgroundColor: '#f8fafc', cursor: 'pointer', textAlign: 'center' }}
              >
                <option value="clinico">Tratamiento Clínico</option>
                <option value="vacuna">Vacuna</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Diagnóstico</label>
              <input 
                type="text" 
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                required
                style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, textAlign: 'center' }}
              />
            </div>

            {recordType === 'clinico' && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Medicación</label>
                  <input 
                    type="text" 
                    name="medication"
                    value={formData.medication}
                    onChange={handleChange}
                    style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, textAlign: 'center' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Dosis</label>
                  <input 
                    type="text" 
                    name="dose"
                    value={formData.dose}
                    onChange={handleChange}
                    style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, textAlign: 'center' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Observaciones</label>
                  <textarea 
                    name="observations"
                    value={formData.observations}
                    onChange={handleChange}
                    rows="4"
                    style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid #e2e8f0', fontSize: '16px', color: '#0f172a', outlineColor: theme.primary, resize: 'vertical', textAlign: 'center' }}
                  />
                </div>
              </>
            )}

            {recordType === 'vacuna' && (
              <div style={{ padding: '24px', border: '2px solid #e2e8f0', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#f8fafc', marginTop: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', minWidth: '90px' }}>Vacuna:</label>
                  <input 
                    type="text" 
                    name="vaccineName"
                    value={formData.vaccineName}
                    onChange={handleChange}
                    required={recordType === 'vacuna'}
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', outlineColor: theme.primary, minWidth: '200px' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', minWidth: '90px' }}>Lote:</label>
                  <input 
                    type="text" 
                    name="batchNumber"
                    value={formData.batchNumber}
                    onChange={handleChange}
                    required={recordType === 'vacuna'}
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', outlineColor: theme.primary, minWidth: '200px' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  <label style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', minWidth: '90px' }}>Prox. Dosis:</label>
                  <input 
                    type="date" 
                    name="nextDoseDate"
                    value={formData.nextDoseDate}
                    onChange={handleChange}
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', outlineColor: theme.primary, color: '#0f172a', minWidth: '200px' }}
                  />
                </div>
              </div>
            )}

            <button 
              type="submit" 
              disabled={isSubmitting}
              style={{ marginTop: '24px', padding: '16px', backgroundColor: theme.primary, border: 'none', borderRadius: '12px', color: '#ffffff', fontSize: '18px', fontWeight: '700', cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1, boxShadow: `0 4px 12px ${theme.primary}40`, width: '100%', maxWidth: '250px', alignSelf: 'center' }}
            >
              {isSubmitting ? 'Guardando...' : 'Guardar'}
            </button>
            
          </form>
          
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
            <button 
              onClick={() => navigate('/vets/dashboard')}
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

export default VetAddRecord;