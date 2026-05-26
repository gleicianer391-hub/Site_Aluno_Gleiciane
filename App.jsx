import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, Award, CheckCircle, AlertTriangle, Clock, Plus, Search, 
  Filter, Sun, Moon, FileText, User, BarChart3, PieChart as PieIcon, 
  LineChart as LineIcon, ChevronRight, ArrowLeft, BookOpen, Percent
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

// --- MOCK DATA GENERATOR (45 Alunos) ---
const NOME_SOBRENOME = {
  nomes: ['Ana', 'Bruno', 'Carlos', 'Diana', 'Eduardo', 'Fernanda', 'Gabriel', 'Helena', 'Igor', 'Julia', 'Lucas', 'Mariana', 'Nicolas', 'Olivia', 'Pedro', 'Beatriz', 'Thiago', 'Larissa', 'Rafael', 'Camila'],
  sobrenomes: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Almeida', 'Pereira', 'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Rocha', 'Mendes', 'Barbosa', 'Freitas']
};

const DISCIPLINAS = ['Biologia', 'História', 'Matemática', 'Português', 'Geografia'];
const TURMAS = ['3º Ano A', '3º Ano B', '3º Ano C'];

const gerarDadosIniciais = () => {
  const alunos = [];
  let idCounter = 1;

  for (let t of TURMAS) {
    for (let i = 0; i < 15; i++) {
      const nome = `${NOME_SOBRENOME.nomes[Math.floor(Math.random() * NOME_SOBRENOME.nomes.length)]} ${NOME_SOBRENOME.sobrenomes[Math.floor(Math.random() * NOME_SOBRENOME.sobrenomes.length)]} ${NOME_SOBRENOME.sobrenomes[Math.floor(Math.random() * NOME_SOBRENOME.sobrenomes.length)]}`;
      const presenca = Math.floor(Math.random() * (100 - 65 + 1)) + 65;
      
      // Gerar notas base para as disciplinas
      const notas = {};
      DISCIPLINAS.forEach(d => {
        notas[d] = parseFloat((Math.random() * (10 - 4) + 4).toFixed(1));
      });
      
      const mediaGeral = parseFloat((Object.values(notas).reduce((a, b) => a + b, 0) / DISCIPLINAS.length).toFixed(1));
      
      let status = 'Regular';
      if (mediaGeral >= 8.5) status = 'Excelente';
      else if (mediaGeral >= 7.0) status = 'Bom';
      else if (mediaGeral < 6.0 || presenca < 75) status = 'Crítico';

      alunos.push({
        id: idCounter++,
        nome,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(nome)}`,
        turma: t,
        presenca,
        notas,
        mediaGeral,
        status,
        comentarioProfessor: 'Aluno demonstra participação ativa e evolução constante nas avaliações periódicas.'
      });
    }
  }
  return alunos;
};

const ATIVIDADES_INICIAIS = [
  { id: 1, nome: 'Relatório de Microbiologia', disciplina: 'Biologia', dataEntrega: '2026-05-10', peso: 2, descricao: 'Estudo de caso sobre bactérias e vetores.', status: 'realizada' },
  { id: 2, nome: 'Resenha: A Peste Negra', disciplina: 'História', dataEntrega: '2026-05-18', peso: 1.5, descricao: 'Análise do impacto socioeconômico na Europa.', status: 'realizada' },
  { id: 3, nome: 'Lista de Equações Exponenciais', disciplina: 'Matemática', dataEntrega: '2026-05-24', peso: 3, descricao: 'Exercícios práticos do livro capítulo 4.', status: 'pendente' },
  { id: 4, nome: 'Análise Sintática', disciplina: 'Português', dataEntrega: '2026-05-20', peso: 2, descricao: 'Produção textual e identificação de orações.', status: 'atrasada' },
];

export default function App() {
  // --- ESTADOS GLOBAIS ---
  const [alunos, setAlunos] = useState(() => {
    const local = localStorage.getItem('edupulse_alunos');
    return local ? JSON.parse(local) : gerarDadosIniciais();
  });

  const [atividades, setAtividades] = useState(() => {
    const local = localStorage.getItem('edupulse_atividades');
    return local ? JSON.parse(local) : ATIVIDADES_INICIAIS;
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('edupulse_theme') === 'dark';
  });

  const [currentView, setCurrentView] = useState('dashboard'); // dashboard | alunos | atividades | perfil-aluno
  const [selectedAlunoId, setSelectedAlunoId] = useState(null);
  
  // Filtros e Busca
  const [searchQuery, setSearchQuery] = useState('');
  const [filtroTurma, setFiltroTurma] = useState('Todos');
  const [filtroDesempenho, setFiltroDesempenho] = useState('Todos');

  // Modal de Atividade
  const [showAtividadeModal, setShowAtividadeModal] = useState(false);
  const [novaAtividade, setNovaAtividade] = useState({
    nome: '', disciplina: 'Biologia', dataEntrega: '', peso: 1, descricao: '', status: 'pendente'
  });

  // --- PERSISTÊNCIA ---
  useEffect(() => {
    localStorage.setItem('edupulse_alunos', JSON.stringify(alunos));
  }, [alunos]);

  useEffect(() => {
    localStorage.setItem('edupulse_atividades', JSON.stringify(atividades));
  }, [atividades]);

  useEffect(() => {
    localStorage.setItem('edupulse_theme', darkMode ? 'dark' : 'light');
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  // --- CÁLCULOS METRICOS ---
  const metricas = useMemo(() => {
    const totalAlunos = alunos.length;
    const mediaGeralTurma = parseFloat((alunos.reduce((acc, curr) => acc + curr.mediaGeral, 0) / totalAlunos).toFixed(1));
    const concluidas = atividades.filter(a => a.status === 'realizada').length;
    const pendentes = atividades.filter(a => a.status === 'pendente').length;
    const atrasadas = atividades.filter(a => a.status === 'atrasada').length;
    const criticos = alunos.filter(a => a.status === 'Crítico').length;

    const ranking = [...alunos].sort((a, b) => b.mediaGeral - a.mediaGeral).slice(0, 5);

    return { totalAlunos, mediaGeralTurma, concluidas, pendentes, atrasadas, criticos, ranking };
  }, [alunos, atividades]);

  // --- FILTRAGEM DE ALUNOS ---
  const alunosFiltrados = useMemo(() => {
    return alunos.filter(aluno => {
      const bateBusca = aluno.nome.toLowerCase().includes(searchQuery.toLowerCase());
      const bateTurma = filtroTurma === 'Todos' || aluno.turma === filtroTurma;
      const bateDesempenho = filtroDesempenho === 'Todos' || aluno.status === filtroDesempenho;
      return bateBusca && bateTurma && bateDesempenho;
    });
  }, [alunos, searchQuery, filtroTurma, filtroDesempenho]);

  // --- HANDLERS ---
  const handleAddAtividade = (e) => {
    e.preventDefault();
    const atividadeCompleta = { ...novaAtividade, id: Date.now() };
    setAtividades([atividadeCompleta, ...atividades]);
    setShowAtividadeModal(false);
    setNovaAtividade({ nome: '', disciplina: 'Biologia', dataEntrega: '', peso: 1, descricao: '', status: 'pendente' });
  };

  const handleUpdateNota = (alunoId, disciplina, novaNota) => {
    const notaNum = parseFloat(novaNota);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) return;

    setAlunos(prev => prev.map(aluno => {
      if (aluno.id === alunoId) {
        const novasNotas = { ...aluno.notas, [disciplina]: notaNum };
        const novaMedia = parseFloat((Object.values(novasNotas).reduce((a, b) => a + b, 0) / DISCIPLINAS.length).toFixed(1));
        
        let novoStatus = 'Regular';
        if (novaMedia >= 8.5) novoStatus = 'Excelente';
        else if (novaMedia >= 7.0) novoStatus = 'Bom';
        else if (novaMedia < 6.0 || aluno.presenca < 75) novoStatus = 'Crítico';

        return { ...aluno, notes: novasNotas, notas: novasNotas, mediaGeral: novaMedia, status: novoStatus };
      }
      return aluno;
    }));
  };

  const handleExportPDFSimulado = () => {
    alert("Relatório PDF Gerado com sucesso! (Em ambiente de produção, esta ação dispararia o download via jspdf/html2pdf).");
  };

  // Cores Temáticas
  const STATUS_COLORS = {
    Excelente: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    Bom: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    Regular: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    Crítico: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
  };

  const alunoSelecionado = alunos.find(a => a.id === selectedAlunoId);

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* --- NAVBAR PRINCIPAL --- */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <BookOpen size={22} />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400">
              EduPulse
            </span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button onClick={() => setCurrentView('dashboard')} className={`transition-colors ${currentView === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'}`}>Dashboard</button>
            <button onClick={() => setCurrentView('alunos')} className={`transition-colors ${currentView === 'alunos' || currentView === 'perfil-aluno' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'}`}>Alunos</button>
            <button onClick={() => setCurrentView('atividades')} className={`transition-colors ${currentView === 'atividades' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'}`}>Atividades</button>
          </nav>

          <div className="flex items-center gap-4">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={handleExportPDFSimulado} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all">
              <FileText size={16} /> <span className="hidden sm:inline">Exportar PDF</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* --- MAIN CONTENT AREA --- */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full transition-all duration-300">
          
          {/* ======================================= */}
          {/* VISTA 1: DASHBOARD PRINCIPAL            */}
          {/* ======================================= */}
          {currentView === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Painel de Desempenho</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Visão analítica e consolidação reativa de dados educacionais.</p>
                </div>
              </div>

              {/* Grid de Métricas Analíticas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total de Alunos</p>
                    <h3 className="text-3xl font-bold mt-1">{metricas.totalAlunos}</h3>
                  </div>
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl"><Users size={24} /></div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Média da Turma</p>
                    <h3 className="text-3xl font-bold mt-1 text-indigo-600 dark:text-indigo-400">{metricas.mediaGeralTurma} <span className="text-sm font-normal text-slate-400">/10</span></h3>
                  </div>
                  <div className="p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-xl"><Award size={24} /></div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Atividades Concluídas</p>
                    <h3 className="text-3xl font-bold mt-1 text-green-600">{metricas.concluidas} <span className="text-sm font-normal text-slate-400">feitas</span></h3>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-xl"><CheckCircle size={24} /></div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Status Crítico</p>
                    <h3 className="text-3xl font-bold mt-1 text-red-500">{metricas.criticos} <span className="text-sm font-normal text-slate-400">alertas</span></h3>
                  </div>
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl"><AlertTriangle size={24} /></div>
                </div>
              </div>

              {/* Seção de Gráficos Integrados */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Gráfico de Barras - Visão Geral do Alunos (Amostra de 10) */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-base flex items-center gap-2"><BarChart3 size={18} className="text-indigo-500"/> Desempenho Amostral de Alunos</h3>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={alunos.slice(0, 10)}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#334155" : "#f1f5f9"} />
                        <XAxis dataKey="nome" tickFormatter={(v) => v.split(' ')[0]} stroke="#94a3b8" fontSize={12} />
                        <YAxis domain={[0, 10]} stroke="#94a3b8" fontSize={12} />
                        <Tooltip contentStyle={darkMode ? {backgroundColor: '#1e293b', borderColor: '#475569'} : {}}/>
                        <Bar dataKey="mediaGeral" fill="#6366f1" radius={[4, 4, 0, 0]} name="Média Geral"/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico de Pizza - Status de Atividades */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <h3 className="font-semibold text-base mb-4 flex items-center gap-2"><PieIcon size={18} className="text-purple-500"/> Atividades Concluídas (%)</h3>
                  <div className="h-56 w-full relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Concluídas', value: metricas.concluidas },
                            { name: 'Pendentes', value: metricas.pendentes },
                            { name: 'Atrasadas', value: metricas.atrasadas }
                          ]}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          <Cell fill="#10b981" />
                          <Cell fill="#f59e0b" />
                          <Cell fill="#ef4444" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute text-center">
                      <p className="text-2xl font-bold">{parseFloat(((metricas.concluidas / atividades.length) * 100 || 0).toFixed(0))}%</p>
                      <p className="text-xs text-slate-400">Sucesso</p>
                    </div>
                  </div>
                  <div className="flex justify-center gap-4 text-xs mt-2">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"/> Realizada</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500"/> Pendente</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"/> Atrasada</span>
                  </div>
                </div>
              </div>

              {/* Ranking e Alertas de Desempenho */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Ranking Melhores Alunos */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <h3 className="font-semibold text-base mb-4 flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Award size={18} /> Top 5 Melhores Alunos (Geral)
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {metricas.ranking.map((aluno, index) => (
                      <div key={aluno.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${index === 0 ? 'bg-amber-500 text-white' : index === 1 ? 'bg-slate-300 text-slate-800' : 'bg-orange-300 text-orange-900'}`}>{index + 1}</span>
                          <img src={aluno.avatar} alt={aluno.nome} className="w-8 h-8 rounded-full bg-slate-100" />
                          <div>
                            <p className="text-sm font-medium">{aluno.nome}</p>
                            <p className="text-xs text-slate-400">{aluno.turma}</p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 rounded-lg">{aluno.mediaGeral}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Alertas - Críticos */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <h3 className="font-semibold text-base mb-4 flex items-center gap-2 text-red-500">
                    <AlertTriangle size={18} /> Alertas Críticos (Atenção Imediata)
                  </h3>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {alunos.filter(a => a.status === 'Crítico').slice(0, 5).map(aluno => (
                      <div key={aluno.id} className="p-3 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/30 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img src={aluno.avatar} alt={aluno.nome} className="w-8 h-8 rounded-full bg-red-100" />
                          <div>
                            <p className="text-sm font-semibold text-red-900 dark:text-red-300">{aluno.nome}</p>
                            <p className="text-xs text-red-700/70 dark:text-red-400/70">{aluno.turma} • Nota: {aluno.mediaGeral} • Presença: {aluno.presenca}%</p>
                          </div>
                        </div>
                        <button onClick={() => { setSelectedAlunoId(aluno.id); setCurrentView('perfil-aluno'); }} className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg">
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    ))}
                    {alunos.filter(a => a.status === 'Crítico').length === 0 && (
                      <p className="text-sm text-slate-400 text-center py-8">Nenhum aluno em estado crítico.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* VISTA 2: LISTAGEM DE ALUNOS COM FILTROS */}
          {/* ======================================= */}
          {currentView === 'alunos' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Alunos</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Controle completo, filtros inteligentes e edições dinâmicas de notas.</p>
              </div>

              {/* Barra de Busca e Filtros Avançados */}
              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar aluno por nome..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-400"><Filter size={14}/> TURMA:</div>
                  <select value={filtroTurma} onChange={(e) => setFiltroTurma(e.target.value)} className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500">
                    <option value="Todos">Todas as Turmas</option>
                    {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>

                  <div className="flex items-center gap-2 text-xs font-medium text-slate-400"><Filter size={14}/> STATUS:</div>
                  <select value={filtroDesempenho} onChange={(e) => setFiltroDesempenho(e.target.value)} className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500">
                    <option value="Todos">Todos os Status</option>
                    <option value="Excelente">Excelente</option>
                    <option value="Bom">Bom</option>
                    <option value="Regular">Regular</option>
                    <option value="Crítico">Crítico</option>
                  </select>
                </div>
              </div>

              {/* Tabela Responsiva de Alunos */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 text-xs uppercase tracking-wider text-slate-400 font-semibold">
                        <th className="py-4 px-6">Aluno</th>
                        <th className="py-4 px-4">Turma</th>
                        <th className="py-4 px-4">Presença</th>
                        <th className="py-4 px-4">Média Geral</th>
                        <th className="py-4 px-4">Desempenho</th>
                        <th className="py-4 px-6 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                      {alunosFiltrados.map((aluno) => (
                        <tr key={aluno.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors">
                          <td className="py-3 px-6 flex items-center gap-3">
                            <img src={aluno.avatar} alt={aluno.nome} className="w-9 h-9 rounded-full bg-slate-100" />
                            <span className="font-medium">{aluno.nome}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{aluno.turma}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className={`font-semibold ${aluno.presenca < 75 ? 'text-red-500' : ''}`}>{aluno.presenca}%</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">{aluno.mediaGeral}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[aluno.status]}`}>
                              {aluno.status}
                            </span>
                          </td>
                          <td className="py-3 px-6 text-center">
                            <button
                              onClick={() => { setSelectedAlunoId(aluno.id); setCurrentView('perfil-aluno'); }}
                              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-indigo-600 hover:text-white dark:bg-slate-700 dark:hover:bg-indigo-500 text-xs font-semibold py-1.5 px-3 rounded-lg transition-all"
                            >
                              Ver Perfil / Notas
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {alunosFiltrados.length === 0 && (
                  <div className="p-8 text-center text-slate-400">Nenhum aluno encontrado correspondente aos filtros.</div>
                )}
              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* VISTA 3: SISTEMA DE ATIVIDADES          */}
          {/* ======================================= */}
          {currentView === 'atividades' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Atividades Curriculares</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Crie, gerencie prazos e acompanhe o andamento de entregas.</p>
                </div>
                <button
                  onClick={() => setShowAtividadeModal(true)}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl shadow-md transition-all"
                >
                  <Plus size={18} /> Adicionar Nova Atividade
                </button>
              </div>

              {/* Grid de Atividades */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {atividades.map((atividade) => (
                  <div key={atividade.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md uppercase tracking-wider">{atividade.disciplina}</span>
                        <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                          atividade.status === 'realizada' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                          atividade.status === 'pendente' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                          'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {atividade.status === 'realizada' && <CheckCircle size={12}/>}
                          {atividade.status === 'pendente' && <Clock size={12}/>}
                          {atividade.status === 'atrasada' && <AlertTriangle size={12}/>}
                          {atividade.status.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg mt-2">{atividade.nome}</h3>
                      <p className="text-xs text-slate-400 mt-1">Prazo final: {atividade.dataEntrega} • Peso: {atividade.peso}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 line-clamp-2">{atividade.descricao}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                      <select
                        value={atividade.status}
                        onChange={(e) => {
                          const statusAtualizado = e.target.value;
                          setAtividades(prev => prev.map(a => a.id === atividade.id ? { ...a, status: statusAtualizado } : a));
                        }}
                        className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5"
                      >
                        <option value="realizada">Realizada</option>
                        <option value="pendente">Pendente</option>
                        <option value="atrasada">Atrasada</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* VISTA 4: PÁGINA INDIVIDUAL DO ALUNO     */}
          {/* ======================================= */}
          {currentView === 'perfil-aluno' && alunoSelecionado && (
            <div className="space-y-6 animate-fadeIn">
              <button onClick={() => setCurrentView('alunos')} className="flex items-center gap-2 text-sm text-indigo-600 font-medium hover:underline">
                <ArrowLeft size={16} /> Voltar para a listagem
              </button>

              {/* Header de Perfil */}
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row gap-6 items-center justify-between">
                <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                  <img src={alunoSelecionado.avatar} alt={alunoSelecionado.nome} className="w-20 h-20 rounded-full bg-slate-100 border-2 border-indigo-500" />
                  <div>
                    <h2 className="text-2xl font-bold">{alunoSelecionado.nome}</h2>
                    <p className="text-slate-400 text-sm">{alunoSelecionado.turma} • Frequência Escolar</p>
                    <span className={`inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[alunoSelecionado.status]}`}>
                      Status: {alunoSelecionado.status}
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-6 border-t sm:border-t-0 pt-4 sm:pt-0 w-full sm:w-auto justify-around">
                  <div className="text-center">
                    <p className="text-xs text-slate-400 uppercase">Média Atual</p>
                    <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{alunoSelecionado.mediaGeral}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-400 uppercase">Presença</p>
                    <p className="text-3xl font-extrabold flex items-center justify-center gap-0.5 text-emerald-500">{alunoSelecionado.presenca}<span className="text-sm font-normal text-slate-400">%</span></p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Lançamento e Controle Direto de Notas */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                  <h3 className="font-bold text-lg flex items-center gap-2"><Percent size={18} className="text-indigo-500"/> Notas por Disciplina (Edição em Tempo Real)</h3>
                  <div className="space-y-3">
                    {DISCIPLINAS.map(d => (
                      <div key={d} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                        <span className="font-medium text-sm">{d}</span>
                        <div className="flex items-center gap-3">
                          <input
                            type="number"
                            min="0"
                            max="10"
                            step="0.1"
                            value={alunoSelecionado.notas[d] ?? ''}
                            onChange={(e) => handleUpdateNota(alunoSelecionado.id, d, e.target.value)}
                            className="w-16 text-center py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-sm focus:ring-2 focus:ring-indigo-500"
                          />
                          <span className="text-xs text-slate-400">/ 10</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gráfico de Evolução e Comentário */}
                <div className="space-y-6">
                  {/* Minigráfico Radar/Linha de Habilidades */}
                  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><LineIcon size={16} className="text-purple-500"/> Evolução de Competências</h3>
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={Object.entries(alunoSelecionado.notas).map(([k,v]) => ({subject: k, nota: v}))}>
                          <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#334155" : "#f1f5f9"} />
                          <XAxis dataKey="subject" tickFormatter={v => v.slice(0,3)} stroke="#94a3b8" fontSize={11} />
                          <YAxis domain={[0, 10]} stroke="#94a3b8" fontSize={11} width={20} />
                          <Tooltip />
                          <Line type="monotone" dataKey="nota" stroke="#8b5cf6" strokeWidth={2} dot={{r: 4}} name="Desempenho"/>
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Comentários Pedagógicos */}
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h3 className="font-bold text-sm mb-2 text-slate-400 uppercase tracking-wider">Parecer do Educador</h3>
                    <p className="text-sm italic text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      "{alunoSelecionado.comentarioProfessor}"
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

      {/* --- MODAL PARA NOVA ATIVIDADE --- */}
      {showAtividadeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold">Criar Nova Atividade</h2>
            <form onSubmit={handleAddAtividade} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Nome da Atividade</label>
                <input required type="text" value={novaAtividade.nome} onChange={e => setNovaAtividade({...novaAtividade, nome: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500" placeholder="Ex: Prova Bimestral" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Disciplina</label>
                  <select value={novaAtividade.disciplina} onChange={e => setNovaAtividade({...novaAtividade, disciplina: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                    {DISCIPLINAS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Peso da Nota</label>
                  <input required type="number" min="0.5" max="5" step="0.5" value={novaAtividade.peso} onChange={e => setNovaAtividade({...novaAtividade, peso: parseFloat(e.target.value)})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Data de Entrega</label>
                <input required type="date" value={novaAtividade.dataEntrega} onChange={e => setNovaAtividade({...novaAtividade, dataEntrega: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Descrição</label>
                <textarea rows="3" value={novaAtividade.descricao} onChange={e => setNovaAtividade({...novaAtividade, descricao: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl" placeholder="Detalhes sobre a entrega..."></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAtividadeModal(false)} className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 font-semibold rounded-xl">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md">Salvar Atividade</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}