import { useState, useEffect } from 'react';
import './App.css';

// Componente Toast (Mantido igual)
const Toast = ({ message, type }) => { // Adicionei 'type' para mudar a cor se quiser
  return (
    <div className="toast-notification" style={{backgroundColor: type === 'error' ? '#E53E3E' : '#319795'}}>
      <div className="toast-icon-circle" style={{color: type === 'error' ? '#E53E3E' : '#319795'}}>
        {type === 'error' ? '!' : (
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        )}
      </div>
      <span>{message}</span>
    </div>
  );
};

function App() {
  // ... Estados anteriores ...
  const [telaAtual, setTelaAtual] = useState('salvas'); 
  const [provas, setProvas] = useState([]);
  const [file, setFile] = useState(null);
  const [provaEditandoId, setProvaEditandoId] = useState(null);
  const [toast, setToast] = useState(null); // Mudei para objeto {msg, type}
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [form, setForm] = useState({
    titulo: '', curso: '', disciplina: '', semestre: '', professor: ''
  });

  // NOVO: Estado para rastrear quais campos estão com erro
  const [errors, setErrors] = useState({});

  // --- FUNÇÃO TOAST MELHORADA ---
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- VALIDAÇÃO ---
  const validarFormulario = (isEdicao = false) => {
    const novosErros = {};
    
    // Verifica campos de texto
    if (!form.titulo.trim()) novosErros.titulo = true;
    if (!form.curso.trim()) novosErros.curso = true;
    if (!form.disciplina.trim()) novosErros.disciplina = true;
    if (!form.semestre.trim()) novosErros.semestre = true;
    if (!form.professor.trim()) novosErros.professor = true;

    // Verifica arquivo (obrigatório apenas na criação)
    if (!isEdicao && !file) {
      showToast("O arquivo da prova é obrigatório!", "error");
      return false; 
    }

    // Se tiver erros de texto
    if (Object.keys(novosErros).length > 0) {
      setErrors(novosErros);
      showToast("Preencha os campos destacados.", "error");
      return false;
    }

    return true; // Passou na validação
  };

  // --- GET ---
  const carregarProvas = async () => {
    try {
      const response = await fetch('http://localhost:3000/provas');
      const data = await response.json();
      setProvas(data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { if (telaAtual === 'salvas') carregarProvas(); }, [telaAtual]);

  // --- FUNÇÕES DE PREPARAÇÃO ---
  const abrirEdicao = (prova) => {
    setProvaEditandoId(prova.id);
    setForm({
      titulo: prova.titulo, curso: prova.curso, disciplina: prova.disciplina,
      semestre: prova.semestre, professor: prova.professor
    });
    setFile(null);
    setErrors({}); // Limpa erros ao abrir
    setTelaAtual('editar');
  };

  const limparFormulario = () => {
    setForm({ titulo: '', curso: '', disciplina: '', semestre: '', professor: '' });
    setFile(null);
    setErrors({});
  };

  const irParaAdicionar = () => {
    limparFormulario();
    setTelaAtual('adicionar');
  };

  // --- HANDLERS DE INPUT ---
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Limpa o erro do campo assim que o usuário digita
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: false });
    }
  };

  // --- CREATE ---
  const handleCreate = async (e) => {
    e.preventDefault();

    // 1. Chama a validação antes de tudo
    if (!validarFormulario(false)) return;

    const formData = new FormData();
    formData.append('provaFile', file);
    Object.keys(form).forEach(key => formData.append(key, form[key]));

    try {
      await fetch('http://localhost:3000/provas', { method: 'POST', body: formData });
      showToast("Enviado com Sucesso!");
      setTelaAtual('salvas');
      limparFormulario();
    } catch (error) { showToast("Erro ao enviar.", "error"); }
  };

  // --- UPDATE ---
  const handleUpdate = async (e) => {
    e.preventDefault();

    // 1. Chama a validação (true indica que é edição, arquivo opcional)
    if (!validarFormulario(true)) return;

    const formData = new FormData();
    if(file) formData.append('provaFile', file);
    Object.keys(form).forEach(key => formData.append(key, form[key]));

    try {
      await fetch(`http://localhost:3000/provas/${provaEditandoId}`, { method: 'PATCH', body: formData });
      showToast("Atualizado com Sucesso!");
      setTelaAtual('salvas');
    } catch (error) { showToast("Erro ao editar.", "error"); }
  };

  // --- DELETE ---
  const handleDeleteClick = () => setShowDeleteModal(true);
  const executeDelete = async () => {
    try {
      await fetch(`http://localhost:3000/provas/${provaEditandoId}`, { method: 'DELETE' });
      setShowDeleteModal(false);
      showToast("Deletado com Sucesso!");
      setTelaAtual('salvas');
    } catch (error) { 
      setShowDeleteModal(false);
      showToast("Erro ao deletar.", "error"); 
    }
  };

  // --- RENDER ---
  return (
    <>
      {toast && <Toast message={toast.msg} type={toast.type} />}
      
      {/* Modal de Delete (Mantido igual) */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
             <div style={{fontSize: '3rem', marginBottom: '10px'}}>⚠️</div>
             <h3 className="modal-title">Excluir prova?</h3>
             <p className="modal-text">Tem certeza que deseja deletar esta prova permanentemente?</p>
             <div className="modal-actions">
               <button className="btn-modal-cancel" onClick={() => setShowDeleteModal(false)}>Cancelar</button>
               <button className="btn-modal-confirm" onClick={executeDelete}>Sim, deletar</button>
             </div>
          </div>
        </div>
      )}

      <aside className="sidebar">
        <div className="logo-text">Manda<br/>Prova</div>
        <div className="menu-icon">🏠</div>
        <div className="menu-icon">🧭</div>
        <div className={`menu-icon ${telaAtual === 'adicionar' ? 'active' : ''}`} onClick={irParaAdicionar}>➕</div>
        <div className={`menu-icon ${telaAtual === 'salvas' ? 'active' : ''}`} onClick={() => setTelaAtual('salvas')}>🔖</div>
      </aside>

      <main className="main-content">
        
        {/* TELA ADICIONAR / EDITAR (Logica unificada para inputs) */}
        {(telaAtual === 'adicionar' || telaAtual === 'editar') && (
          <>
            <header className="header">
              <h1 className="page-title">{telaAtual === 'adicionar' ? 'Adicionar prova' : 'Editar prova'}</h1>
              <div style={{fontSize: '2rem', cursor:'pointer'}}>👤</div>
            </header>

            <div className="content-body">
              <div className="form-container">
                <form onSubmit={telaAtual === 'adicionar' ? handleCreate : handleUpdate}>
                  
                  <label className="input-label">Título</label>
                  <input 
                    className={`rounded-input ${errors.titulo ? 'input-error' : ''}`} /* <--- AQUI A MÁGICA DO CSS */
                    name="titulo" 
                    value={form.titulo} 
                    onChange={handleChange} 
                    placeholder="Prova de..." 
                  />
                  
                  <div className="grid-row">
                    <input 
                        className={`rounded-input ${errors.curso ? 'input-error' : ''}`} 
                        name="curso" value={form.curso} onChange={handleChange} placeholder="Curso" 
                    />
                    <input 
                        className={`rounded-input ${errors.disciplina ? 'input-error' : ''}`} 
                        name="disciplina" value={form.disciplina} onChange={handleChange} placeholder="Disciplina" 
                    />
                  </div>

                  <div className="grid-row">
                    <input 
                        className={`rounded-input ${errors.semestre ? 'input-error' : ''}`} 
                        name="semestre" value={form.semestre} onChange={handleChange} placeholder="Semestre" 
                    />
                    <input 
                        className={`rounded-input ${errors.professor ? 'input-error' : ''}`} 
                        name="professor" value={form.professor} onChange={handleChange} placeholder="Professor" 
                    />
                  </div>

                  <div className="upload-section">
                      <label htmlFor="file-upload" className="upload-area" style={{flexDirection: 'column'}}>
                        {file ? (
                           <span style={{color:'white', fontWeight:'bold'}}>{telaAtual === 'adicionar' ? file.name : `Novo: ${file.name}`}</span>
                        ) : (
                           <>
                             <svg width={telaAtual === 'adicionar' ? "80" : "60"} height={telaAtual === 'adicionar' ? "80" : "60"} viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{opacity: 0.5}}>
                               <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                             </svg>
                             {telaAtual === 'editar' && <p style={{color: '#eee', fontSize: '0.8rem', marginTop: '10px'}}>(Clique para alterar)</p>}
                           </>
                        )}
                      </label>
                      <input type="file" id="file-upload" style={{display:'none'}} onChange={e => setFile(e.target.files[0])} />
                      
                      <div className="actions">
                        <button type="submit" className="btn btn-enviar">
                            {telaAtual === 'adicionar' ? '➤ Enviar' : '➤ Salvar'}
                        </button>
                        
                        <button type="button" className="btn btn-cancelar" onClick={() => setTelaAtual('salvas')}>✕ Cancelar</button>
                        
                        {telaAtual === 'editar' && (
                            <button type="button" className="btn btn-deletar-vermelho" onClick={handleDeleteClick}>🗑 Deletar</button>
                        )}
                      </div>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* TELA SALVAS */}
        {telaAtual === 'salvas' && (
           /* ... (Seu código de salvas que já estava pronto) ... */
           <>
            <header className="header">
              <h1 className="page-title">Minhas Provas</h1>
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
      </main>
    </>
  );
}

export default App;
