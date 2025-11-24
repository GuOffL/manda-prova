import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [telaAtual, setTelaAtual] = useState('adicionar'); // Começa na tela de adicionar
  const [provas, setProvas] = useState([]); // Lista de provas
  const [file, setFile] = useState(null);
  
  // Estado do formulário
  const [form, setForm] = useState({
    titulo: '', curso: '', disciplina: '', semestre: '', professor: ''
  });

  // --- 1. BUSCAR PROVAS (GET) ---
  const carregarProvas = async () => {
    try {
      const response = await fetch('http://localhost:3000/provas');
      const data = await response.json();
      setProvas(data);
    } catch (error) {
      console.error("Erro ao conectar com o backend:", error);
    }
  };

  // Carrega sempre que entrar na tela 'salvas'
  useEffect(() => {
    if (telaAtual === 'salvas') carregarProvas();
  }, [telaAtual]);

  // --- 2. ENVIAR PROVA (POST) ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      alert("Selecione um arquivo para enviar!");
      return;
    }

    // 1. Cria o objeto FormData
    const formData = new FormData();
    
    // 2. Adiciona o arquivo com o nome esperado pelo Controller ('provaFile')
    formData.append('provaFile', file); 
    
    // 3. Adiciona os campos de texto do DTO
    formData.append('titulo', form.titulo);
    formData.append('curso', form.curso);
    formData.append('disciplina', form.disciplina);
    formData.append('semestre', form.semestre);
    formData.append('professor', form.professor);
    
    // NOTA: O campo 'filePath' não é enviado pelo front; o back o adiciona.

    try {
      await fetch('http://localhost:3000/provas', {
        method: 'POST',
        // NÃO defina 'Content-Type'; o navegador fará isso automaticamente para FormData
        body: formData, 
      });
      
      alert("✅ Prova salva com sucesso!");
      // Limpar estados
      setForm({ titulo: '', curso: '', disciplina: '', semestre: '', professor: '' });
      setFile(null);
      carregarProvas(); 

    } catch (error) {
      alert("Erro ao salvar.");
    }
  };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      {/* BARRA LATERAL */}
      <aside className="sidebar">
        <div className="logo-text">Manda<br/>Prova</div>
        <div className="menu-icon">🏠</div>
        <div className="menu-icon">🧭</div>
        
        {/* Botão Adicionar (+) */}
        <div 
          className={`menu-icon ${telaAtual === 'adicionar' ? 'active' : ''}`}
          onClick={() => setTelaAtual('adicionar')}
        >➕</div>
        
        {/* Botão Salvas (🔖) */}
        <div 
          className={`menu-icon ${telaAtual === 'salvas' ? 'active' : ''}`}
          onClick={() => setTelaAtual('salvas')}
        >🔖</div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main className="main-content">
        
        {/* --- TELA: ADICIONAR --- */}
        {telaAtual === 'adicionar' && (
          <div className="form-container">
            <header className="header">
              <h1 className="page-title">Adicionar prova</h1>
              <div style={{fontSize: '2rem'}}>👤</div>
            </header>

            <form onSubmit={handleSubmit}>
              <label className="input-label">Título</label>
              <input className="rounded-input" name="titulo" placeholder="Digite aqui..." value={form.titulo} onChange={handleChange} required />
              
              <div className="grid-row">
                <select className="rounded-input" name="curso" value={form.curso} onChange={handleChange}>
                  <option value="">Curso</option><option>Computação</option><option>Engenharia</option>
                </select>
                <select className="rounded-input" name="disciplina" value={form.disciplina} onChange={handleChange}>
                  <option value="">Disciplina</option><option>IHC</option><option>Cálculo</option>
                </select>
              </div>

              <div className="grid-row">
                <select className="rounded-input" name="semestre" value={form.semestre} onChange={handleChange}>
                  <option value="">Semestre</option><option>2024.1</option><option>2024.2</option>
                </select>
                <select className="rounded-input" name="professor" value={form.professor} onChange={handleChange}>
                  <option value="">Professor</option><option>Roberto</option><option>Cynara</option>
                </select>
              </div>

              {/* Upload e Botões lado a lado */}
              <div className="upload-section">
                {/* Use um label para o input file */}
                <label htmlFor="file-upload" className="upload-area">
                    {/* Ícone de Clipe e mensagem (opcional) */}
                    {file ? 
                      <p style={{color: 'white'}}>Arquivo selecionado: {file.name}</p> :
                      <p style={{color: 'white', fontSize: '2rem'}}>📎</p> 
                    }
                </label>
                
                {/* Input de Arquivo real e escondido */}
                <input 
                  type="file"
                  id="file-upload"
                  style={{ display: 'none' }} // Esconde o input feio do navegador
                  onChange={(e) => setFile(e.target.files[0])} // Salva o arquivo no estado
                  required
                />
                <div className="actions">
                  <button type="submit" className="btn btn-enviar">➤ Enviar</button>
                  <button type="button" className="btn btn-cancelar">✕ Cancelar</button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* --- TELA: SALVAS --- */}
        {telaAtual === 'salvas' && (
          <div>
            <header className="header">
              <h1 className="page-title">Salvas</h1>
              <div style={{fontSize: '2rem'}}>👤</div>
            </header>

            <div className="tabs">
              <div className="tab active">Provas</div>
              <div className="tab">Pastas</div>
            </div>

            <div className="exams-grid">
              {provas.length === 0 ? <p>Nenhuma prova encontrada.</p> : provas.map((prova) => (
                <div key={prova.id} className="exam-card">
                  <div className="card-icon-box">
                    <div className="card-line"></div><div className="card-line"></div>
                    <div className="card-line"></div><div className="card-line"></div>
                  </div>
                  <div className="exam-title">{prova.titulo}</div>
                  <small style={{color:'#aaa'}}>{prova.disciplina}</small>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </>
  );
}

export default App;