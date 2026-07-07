import { useNavigate } from 'react-router-dom';
import { roleThemes } from '../utils/themeData';

function Welcome() {
  const navigate = useNavigate();
  const theme = roleThemes.Common;

  const handleRoleSelection = (role) => {
    navigate(`/login?role=${role}`);
  };

  return (
    <div style={{ height: '100vh', width: '100vw', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: `url(${theme.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center', padding: '20px', fontFamily: '"Segoe UI", Roboto, sans-serif' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.overlay, zIndex: 0 }} />
      <div style={{ position: 'relative', zIndex: 1, backgroundColor: '#ffffff', padding: '40px 30px', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
          <img src="/assets/icons/logo.png" alt="Logo PeloPicoData" style={{ width: '300px', height: '300px', objectFit: 'contain' }} />
        <h1 style={{ fontSize: '40px', color: '#1a1a1a', margin: '15px 0 5px 0', fontWeight: '700' }}>PeloPicoData</h1>
        <p style={{ color: '#666', fontSize: '15px', marginBottom: '35px' }}>Selecciona tu perfil para ingresar al sistema</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <button className="role-btn" onClick={() => handleRoleSelection('Vet')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', fontSize: '16px', borderRadius: '12px', cursor: 'pointer', border: '2px solid #e0e7ff', backgroundColor: '#f8fafc', color: '#1e3a8a', fontWeight: '600' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>            
              <img src="/assets/icons/vet.png" alt="" style={{ width: '25px', height: '25px', objectFit: 'contain' }} />
              Veterinario
            </span>
          </button>
          <button className="role-btn" onClick={() => handleRoleSelection('Customer')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', fontSize: '16px', borderRadius: '12px', cursor: 'pointer', border: '2px solid #ffedd5', backgroundColor: '#f8fafc', color: '#7c2d12', fontWeight: '600' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/assets/icons/species.png" alt="" style={{ width: '25px', height: '25px', objectFit: 'contain' }} />
              Cliente
            </span>
          </button>
          <button className="role-btn" onClick={() => handleRoleSelection('Rancher')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', fontSize: '16px', borderRadius: '12px', cursor: 'pointer', border: '2px solid #dcfce7', backgroundColor: '#f8fafc', color: '#14532d', fontWeight: '600' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/assets/icons/cow.png" alt="" style={{ width: '25px', height: '25px', objectFit: 'contain' }} />
              Ganadero
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Welcome;