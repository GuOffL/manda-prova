import { useState, useEffect } from 'react';
import './App.css';

// --- COMPONENTE TOAST (VISUAL DA IMAGEM) ---
const Toast = ({ message }) => {
  return (
    <div className="toast-notification">
      {/* Ícone: Círculo branco com check verde */}
      <div className="toast-icon-circle">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      {/* Mensagem */}
      <span>{message}</span>
    </div>
  );
};

function App() {
  const [telaAtual, setTelaAtual] = useState('salvas'); 
  const [provas, setProvas] = useState([]);
  const [file, setFile] = useState(null);
  const [provaEditandoId, setProvaEditandoId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Estado da Notificação
  const [toastMessage, setToastMessage] = useState(null);

  const [form, setForm] = useState({
    titulo: '', curso: '', disciplina: '', semestre: '', professor: ''
  });

  // --- FUNÇÃO DE MOSTRAR TOAST ---
  const showToast = (msg) => {
    setToastMessage(msg);
    // Some depois de 4 segundos
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // --- BUSCAR (GET) ---
  const carregarProvas = async () => {
    try {
      const response = await fetch('http://localhost:3000/provas');
      const data = await response.json();
      setProvas(data);
    } catch (error) {
      console.error("Erro ao buscar:", error);
    }
  };

  useEffect(() => {
    if (telaAtual === 'salvas') carregarProvas();
  }, [telaAtual]);

  // --- PREPARAR EDIÇÃO ---
  const abrirEdicao = (prova) => {
    setProvaEditandoId(prova.id);
    setForm({
      titulo: prova.titulo,
      curso: prova.curso,
      disciplina: prova.disciplina,
      semestre: prova.semestre,
      professor: prova.professor
    });
    setFile(null);
    setTelaAtual('editar');
  };

  // --- SALVAR NOVO (POST) ---
  const handleCreate = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    if(file) formData.append('provaFile', file);
    Object.keys(form).forEach(key => formData.append(key, form[key]));

    try {
      await fetch('http://localhost:3000/provas', { method: 'POST', body: formData });
      
      showToast("Enviado com Sucesso!"); // <--- Chama o Pop-up
      
      setTelaAtual('salvas');
      setForm({ titulo: '', curso: '', disciplina: '', semestre: '', professor: '' });
      setFile(null);
    } catch (error) {
      showToast("Erro ao enviar.");
    }
  };

  // --- ATUALIZAR EXISTENTE (PATCH) ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    if(file) formData.append('provaFile', file);
    Object.keys(form).forEach(key => formData.append(key, form[key]));

    try {
      await fetch(`http://localhost:3000/provas/${provaEditandoId}`, {
        method: 'PATCH',
        body: formData
      });
      
      showToast("Atualizado com Sucesso!"); // <--- Chama o Pop-up
      
      setTelaAtual('salvas');
    } catch (error) {
      showToast("Erro ao editar.");
    }
  };

  // --- DELETAR (DELETE) ---
  // 1. Chamado quando clica no botão "Deletar Prova" na tela
  const handleDeleteClick = () => {
    setShowDeleteModal(true); // Apenas abre o pop-up customizado
  };

  // 2. Chamado quando clica em "Sim, deletar" DENTRO do pop-up
  const executeDelete = async () => {
    try {
      await fetch(`http://localhost:3000/provas/${provaEditandoId}`, {
        method: 'DELETE'
      });
      
      setShowDeleteModal(false); // Fecha o modal
      showToast("Deletado com Sucesso!"); // Mostra o balão verde
      setTelaAtual('salvas'); // Volta para a lista
      
    } catch (error) {
      setShowDeleteModal(false);
      showToast("Erro ao deletar.");
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      {/* COMPONENTE TOAST (Renderiza se houver mensagem) */}
      {toastMessage && <Toast message={toastMessage} />}

      <aside className="sidebar">
        <div className="logo-text">Manda<br/>Prova</div>
        <div className="menu-icon">🏠</div>
        <div className="menu-icon">🧭</div>
        <div className={`menu-icon ${telaAtual === 'adicionar' ? 'active' : ''}`} onClick={() => {
             setForm({ titulo: '', curso: '', disciplina: '', semestre: '', professor: '' });
             setFile(null);
             setTelaAtual('adicionar');
        }}>➕</div>
        <div className={`menu-icon ${telaAtual === 'salvas' ? 'active' : ''}`} onClick={() => setTelaAtual('salvas')}>🔖</div>
      </aside>

      <main className="main-content">
        
        {/* --- TELA ADICIONAR --- */}
        {telaAtual === 'adicionar' && (
          <>
            <header className="header">
              <h1 className="page-title">Adicionar prova</h1>
              <div style={{fontSize: '2rem', cursor:'pointer'}}>👤</div>
            </header>
            <div className="content-body">
              <div className="form-container">
                <form onSubmit={handleCreate}>
                  <label className="input-label">Título</label>
                  <input className="rounded-input" name="titulo" value={form.titulo} onChange={handleChange} placeholder="Prova de..." required />
                  <div className="grid-row">
                      <input className="rounded-input" name="curso" value={form.curso} onChange={handleChange} placeholder="Curso" />
                      <input className="rounded-input" name="disciplina" value={form.disciplina} onChange={handleChange} placeholder="Disciplina" />
                  </div>
                  <div className="grid-row">
                      <input className="rounded-input" name="semestre" value={form.semestre} onChange={handleChange} placeholder="Semestre" />
                      <input className="rounded-input" name="professor" value={form.professor} onChange={handleChange} placeholder="Professor" />
                  </div>
                  <div className="upload-section">
                      <label htmlFor="file-add" className="upload-area">
                        {file ? (
                          <span style={{color:'white', fontWeight:'bold'}}>{file.name}</span>
                        ) : (
                          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{opacity: 0.5}}>
                            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                          </svg>
                        )}
                      </label>
                      <input type="file" id="file-add" style={{display:'none'}} onChange={e => setFile(e.target.files[0])} />
                      <div className="actions">
                        <button type="submit" className="btn btn-enviar">➤ Enviar</button>
                        <button type="button" className="btn btn-cancelar" onClick={() => setTelaAtual('salvas')}>✕ Cancelar</button>
                      </div>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* --- TELA EDITAR --- */}
        {telaAtual === 'editar' && (
          <>
            <header className="header">
              <h1 className="page-title">Editar prova</h1>
              <div style={{fontSize: '2rem', cursor:'pointer'}}>👤</div>
            </header>
            <div className="content-body">
              <div className="form-container">
                <form onSubmit={handleUpdate}>
                  <label className="input-label">Título</label>
                  <input className="rounded-input" name="titulo" value={form.titulo} onChange={handleChange} />
                  <div className="grid-row">
                      <input className="rounded-input" name="curso" value={form.curso} onChange={handleChange} />
                      <input className="rounded-input" name="disciplina" value={form.disciplina} onChange={handleChange} />
                  </div>
                  <div className="grid-row">
                      <input className="rounded-input" name="semestre" value={form.semestre} onChange={handleChange} />
                      <input className="rounded-input" name="professor" value={form.professor} onChange={handleChange} />
                  </div>
                  <div className="upload-section">
                      <label htmlFor="file-edit" className="upload-area" style={{flexDirection: 'column'}}>
                        {file ? (
                          <span style={{color:'white', fontWeight:'bold'}}>Novo: {file.name}</span>
                        ) : (
                          <>
                            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{opacity: 0.5}}>
                              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                            </svg>
                            <p style={{color: '#eee', fontSize: '0.8rem', marginTop: '10px'}}>(Clique para alterar)</p>
                          </>
                        )}
                      </label>
                      <input type="file" id="file-edit" style={{display:'none'}} onChange={e => setFile(e.target.files[0])} />
                      <div className="actions">
                        <button type="submit" className="btn btn-enviar">➤ Salvar</button>
                        <button type="button" className="btn btn-cancelar" onClick={() => setTelaAtual('salvas')}>✕ Cancelar</button>
                        <button type="button" className="btn btn-deletar-vermelho" onClick={handleDeleteClick}>🗑 Deletar</button>
                      </div>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* --- TELA SALVAS --- */}
        {telaAtual === 'salvas' && (
          <>
            <header className="header">
              <h1 className="page-title">Salvas</h1>
              <div style={{fontSize: '2rem', cursor:'pointer'}}>👤</div>
            </header>
            <div className="content-body">
              <div className="tabs">
                <div className="tab active">Provas</div>
                <div className="tab">Pastas</div>
              </div>
              <div style={{marginBottom: '25px'}}>
                 <span className="filter-badge">Enviadas por você</span>
              </div>
              <div className="exams-grid">
                {provas.length === 0 ? (
                  <p style={{color: '#aaa'}}>Nenhuma prova encontrada.</p>
                ) : (
                  provas.map((prova) => (
                    <div key={prova.id} className="exam-card" onClick={() => abrirEdicao(prova)}>
                      <div className="card-icon-box">
                        <div className="card-line"></div><div className="card-line"></div><div className="card-line"></div>
                      </div>
                      <div className="exam-title">{prova.titulo}</div>
                      <small style={{color:'#718096'}}>{prova.disciplina}</small>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {/* --- MODAL CUSTOMIZADO DE DELEÇÃO --- */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          {/* stopPropagation impede que clicar na caixa feche o modal */}
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            
            {/* Ícone de Alerta (Opcional) */}
            <div style={{fontSize: '3rem', marginBottom: '10px'}}>⚠️</div>
            
            <h3 className="modal-title">Excluir prova?</h3>
            <p className="modal-text">
              Tem certeza que deseja deletar esta prova permanentemente? Essa ação não pode ser desfeita.
            </p>
            
            <div className="modal-actions">
              <button 
                className="btn-modal-cancel" 
                onClick={() => setShowDeleteModal(false)}
              >
                Cancelar
              </button>
              
              <button 
                className="btn-modal-confirm" 
                onClick={executeDelete}
              >
                Sim, deletar
              </button>
            </div>
          </div>
        </div>
      )}

      </main>
    </>
  );
}

export default App;