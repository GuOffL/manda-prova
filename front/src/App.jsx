import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [telaAtual, setTelaAtual] = useState('salvas'); 
  const [provas, setProvas] = useState([]);
  const [file, setFile] = useState(null);
  
  // Estado para saber QUAL prova estamos editando (guarda o ID)
  const [provaEditandoId, setProvaEditandoId] = useState(null);

  const [form, setForm] = useState({
    titulo: '', curso: '', disciplina: '', semestre: '', professor: ''
  });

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
    // Preenche o formulário com os dados da prova clicada
    setForm({
      titulo: prova.titulo,
      curso: prova.curso,
      disciplina: prova.disciplina,
      semestre: prova.semestre,
      professor: prova.professor
    });
    setFile(null); // Reseta o arquivo (usuário só anexa novo se quiser)
    setTelaAtual('editar');
  };

  // --- SALVAR NOVO (POST) ---
  const handleCreate = async (e) => {
    e.preventDefault();
    // ... (Sua lógica de criar existente, usando FormData)
    // Vou simplificar aqui chamando a API direto para focar na edição:
    const formData = new FormData();
    if(file) formData.append('provaFile', file);
    Object.keys(form).forEach(key => formData.append(key, form[key]));

    await fetch('http://localhost:3000/provas', { method: 'POST', body: formData });
    alert("Criado com sucesso!");
    setTelaAtual('salvas');
    setForm({ titulo: '', curso: '', disciplina: '', semestre: '', professor: '' });
  };

  // --- ATUALIZAR EXISTENTE (PATCH) ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    // Só manda arquivo se o usuário tiver selecionado um novo
    if(file) formData.append('provaFile', file);
    
    // Manda os dados de texto
    Object.keys(form).forEach(key => formData.append(key, form[key]));

    try {
      await fetch(`http://localhost:3000/provas/${provaEditandoId}`, {
        method: 'PATCH', // ou PUT, dependendo do seu backend
        body: formData
      });
      alert("✅ Editado com sucesso!");
      setTelaAtual('salvas');
    } catch (error) {
      alert("Erro ao editar.");
    }
  };

  // --- DELETAR (DELETE) ---
  const handleDelete = async () => {
    if (confirm("Tem certeza que deseja deletar esta prova?")) {
      try {
        await fetch(`http://localhost:3000/provas/${provaEditandoId}`, {
          method: 'DELETE'
        });
        alert("🗑️ Prova deletada.");
        setTelaAtual('salvas');
      } catch (error) {
        alert("Erro ao deletar.");
      }
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      <aside className="sidebar">
        <div className="logo-text">Manda<br/>Prova</div>
        <div className="menu-icon">🏠</div>
        <div className="menu-icon">🧭</div>
        <div className={`menu-icon ${telaAtual === 'adicionar' ? 'active' : ''}`} onClick={() => {
             setForm({ titulo: '', curso: '', disciplina: '', semestre: '', professor: '' }); // Limpa form ao clicar em adicionar
             setTelaAtual('adicionar');
        }}>➕</div>
        <div className={`menu-icon ${telaAtual === 'salvas' ? 'active' : ''}`} onClick={() => setTelaAtual('salvas')}>🔖</div>
      </aside>

      <main className="main-content">
        
        {/* --- TELA: ADICIONAR --- */}
        {telaAtual === 'adicionar' && (
          <>
            {/* 1. HEADER FICA FORA DO CONTAINER AGORA (Para ocupar 100%) */}
            <header className="header">
              <h1 className="page-title">Adicionar prova</h1>
              <div style={{fontSize: '2rem', cursor:'pointer'}}>👤</div>
            </header>

            <div className="content-body">
              <div className="form-container">
                <form onSubmit={handleCreate}>
                  <label className="input-label">Título</label>
                  <input className="rounded-input" name="titulo" placeholder="Prova de..." value={form.titulo} onChange={handleChange} required />
                  
                  <div className="grid-row">
                    <input className="rounded-input" name="curso" placeholder="Curso" value={form.curso} onChange={handleChange} />
                    <input className="rounded-input" name="disciplina" placeholder="Disciplina" value={form.disciplina} onChange={handleChange} />
                  </div>

                  <div className="grid-row">
                    <input className="rounded-input" name="semestre" placeholder="Semestre" value={form.semestre} onChange={handleChange} />
                    <input className="rounded-input" name="professor" placeholder="Professor" value={form.professor} onChange={handleChange} />
                  </div>

                  {/* Upload e Botões lado a lado */}
                  <div className="upload-section">
                    
                    {/* 2. ÍCONE DE CLIPE GRANDE (SVG) */}
                    <label htmlFor="file-add" className="upload-area">
                      {file ? (
                        <span style={{color:'white', fontWeight:'bold'}}>{file.name}</span>
                      ) : (
                        // SVG do Clipe (Grande e Centralizado)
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

        {/* --- TELA: SALVAS --- */}
        {telaAtual === 'salvas' && (
          <>
            {/* 1. CABEÇALHO (Fundo Cinza Claro, Largura Total) */}
            <header className="header">
              <h1 className="page-title">Salvas</h1>
              <div style={{fontSize: '2rem', cursor:'pointer'}}>👤</div>
            </header>

            {/* 2. CORPO DO CONTEÚDO (Fundo Branco, com Margens) */}
            <div className="content-body">
              
              {/* Abas de Navegação */}
              <div className="tabs">
                <div className="tab active">Provas</div>
                <div className="tab">Pastas</div>
              </div>

              {/* Filtro / Título da Seção */}
              <div style={{marginBottom: '25px'}}>
                 <span className="filter-badge">Enviadas por você</span>
              </div>

              {/* Grid de Cards */}
              <div className="exams-grid">
                {provas.length === 0 ? (
                  <p style={{color: '#aaa'}}>Nenhuma prova encontrada.</p>
                ) : (
                  provas.map((prova) => (
                    <div 
                        key={prova.id} 
                        className="exam-card" 
                        onClick={() => abrirEdicao(prova)} // Clicar abre a edição
                    >
                      {/* Ícone Azul Quadrado (Estilo Figma) */}
                      <div className="card-icon-box">
                        <div className="card-line"></div>
                        <div className="card-line"></div>
                        <div className="card-line"></div>
                      </div>
                      
                      {/* Informações da Prova */}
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