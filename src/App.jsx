import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, Award, CheckCircle, AlertTriangle, Moon, Sun, 
  FileText, BarChart3, PieChart as PieIcon, LineChart as LineIcon, 
  ArrowLeft, BookOpen, Percent, Plus, Search
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

// --- BANCO DE DADOS INICIAL: 5 ALUNOS ---
const ALUNOS_INICIAIS = [
  {
    id: 1,
    nome: 'Ana Silva Ribeiro',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ana',
    turma: '3º Ano A',
    presenca: 95,
    notas: { 'Biologia': 9.2, 'História': 8.8, 'Matemática': 9.5, 'Português': 9.0, 'Geografia': 8.5 },
    mediaGeral: 9.0,
    status: 'Excelente',
    comentarioProfessor: 'Aluna excepcional, demonstra liderança em atividades em grupo e raciocínio lógico rápido.'
  },
  {
    id: 2,
    nome: 'Bruno Santos Lima',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bruno',
    turma: '3º Ano A',
    presenca: 88,
    notas: { 'Biologia': 7.5, 'História': 8.0, 'Matemática': 6.8, 'Português': 7.2, 'Geografia': 7.5 },
    mediaGeral: 7.4,
    status: 'Bom',
    comentarioProfessor: 'Bom desempenho geral. Precisa focar um pouco mais nos exercícios de exatas para o próximo bimestre.'
  },
  {
    id: 3,
    nome: 'Carlos Oliveira Souza',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
    turma: '3º Ano B',
    presenca: 78,
    notas: { 'Biologia': 6.2, 'História': 6.5, 'Matemática': 5.8, 'Português': 6.0, 'Geografia': 6.5 },
    mediaGeral: 6.2,
    status: 'Regular',
    comentarioProfessor: 'Aluno calmo, porém disperso. Apresenta potencial, mas necessita de maior dedicação nas entregas.'
  },
  {
    id: 4,
    nome: 'Diana Rodrigues Ferreira',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana',
    turma: '3º Ano B',
    presenca: 62,
    notas: { 'Biologia': 4.5, 'História': 5.0, 'Matemática': 4.0, 'Português': 5.5, 'Geografia': 4.8 },
    mediaGeral: 4.8,
    status: 'Crítico',
    comentarioProfessor: 'Alerta vermelho devido ao alto índice de faltas e notas abaixo da média. Necessita de plano de recuperação urgente.'
  },
  {
    id: 5,
    nome: 'Eduardo Costa Almeida',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eduardo',
    turma: '3º Ano A',
    presenca: 92,
    notas: { 'Biologia': 8.2, 'História': 7.8, 'Matemática': 8.5, 'Português': 8.0, 'Geografia': 8.0 },
    mediaGeral: 8.1,
    status: 'Bom',
    comentarioProfessor: 'Muito participativo nas aulas de ciências humanas e biológicas. Mantém um ritmo de estudo constante.'
  }
];

const DISCIPLINAS = ['Biologia', 'História', 'Matemática', 'Português', 'Geografia'];
const TURMAS = ['3º Ano A', '3º Ano B'];

const ATIVIDADES_INICIAIS = [
  { id: 1, nome: 'Relatório de Microbiologia', disciplina: 'Biologia', dataEntrega: '2026-05-10', peso: 2, descricao: 'Estudo de caso sobre bactérias e vetores.', status: 'realizada' },
  { id: 2, nome: 'Resenha: A Peste Negra', disciplina: 'História', dataEntrega: '2026-05-18', peso: 1.5, descricao: 'Análise do impacto socioeconômico na Europa.', status: 'realizada' },
  { id: 3, nome: 'Lista de Equações Exponenciais', disciplina: 'Matemática', dataEntrega: '2026-05-24', peso: 3, descricao: 'Exercícios práticos do livro capítulo 4.', status: 'pendente' },
  { id: 4, nome: 'Análise Sintática Avançada', disciplina: 'Português', dataEntrega: '2026-05-20', peso: 2, descricao: 'Produção textual e identificação de orações.', status: 'atrasada' },
];

export default function App() {
  const [alunos, setAlunos] = useState(() => {
    const local = localStorage.getItem('edupulse_alunos_v5');
    return local ? JSON.parse(local) : ALUNOS_INICIAIS;
  });

  const [atividades, setAtividades] = useState(() => {
    const local = localStorage.getItem('edupulse_atividades_v5');
    return local ? JSON.parse(local) : ATIVIDADES_INICIAIS;
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('edupulse_theme') === 'dark';
  });

  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedAlunoId, setSelectedAlunoId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtroTurma, setFiltroTurma] = useState('Todos');

  const [showAtividadeModal, setShowAtividadeModal] = useState(false);
  const [novaAtividade, setNovaAtividade] = useState({
    nome: '', disciplina: 'Biologia', dataEntrega: '', peso: 1, descricao: '', status: 'pendente'
  });

  useEffect(() => {
    localStorage.setItem('edupulse_alunos_v5', JSON.stringify(alunos));
  }, [alunos]);

  useEffect(() => {
    localStorage.setItem('edupulse_atividades_v5', JSON.stringify(atividades));
  }, [atividades]);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('edupulse_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const metricas = useMemo(() => {
    const totalAlunos = alunos.length;
    const mediaGeralTurma = parseFloat((alunos.reduce((acc, curr) => acc + curr.mediaGeral, 0) / totalAlunos).toFixed(1));
    const concluidas = atividades.filter(a => a.status === 'realizada').length;
    const pendentes = atividades.filter(a => a.status === 'pendente').length;
    const atrasadas = atividades.filter(a => a.status === 'atrasada').length;
    const criticos = alunos.filter(a => a.status === 'Crítico').length;
    const ranking = [...alunos].sort((a, b) => b.mediaGeral - a.mediaGeral);

    return { totalAlunos, mediaGeralTurma, concluidas, pendentes, atrasadas, criticos, ranking };
  }, [alunos, atividades]);

  const alunosFiltrados = useMemo(() => {
    return alunos.filter(aluno => {
      const bateBusca = aluno.nome.toLowerCase().includes(searchQuery.toLowerCase());
      const bateTurma = filtroTurma === 'Todos' || aluno.turma === filtroTurma;
      return bateBusca && bateTurma;
    });
  }, [alunos, searchQuery, filtroTurma]);

  const handleAddAtividade = (e) => {
    e.preventDefault();
    setAtividades([{ ...novaAtividade, id: Date.now() }, ...atividades]);
    setShowAtividadeModal(false);
    setNovaAtividade({ nome: '', disciplina: 'Biologia', dataEntrega: '', peso: 1, descricao: '', status: 'pendente' });
  };

  const handleUpdateNota = (alunoId, disciplina, novaNota) => {
    let notaNum = parseFloat(novaNota);
    if (novaNota === '') notaNum = 0;
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) return;

    setAlunos(prev => prev.map(aluno => {
      if (aluno.id === alunoId) {
        const novasNotas = { ...aluno.notas, [disciplina]: notaNum };
        const novaMedia = parseFloat((Object.values(novasNotas).reduce((a, b) => a + b, 0) / DISCIPLINAS.length).toFixed(1));
        
        let novoStatus = 'Regular';
        if (novaMedia >= 8.5) novoStatus = 'Excelente';
        else if (novaMedia >= 7.0) novoStatus = 'Bom';
        else if (novaMedia < 6.0 || aluno.presenca < 75) novoStatus = 'Crítico';

        return { ...aluno, notas: novasNotas, mediaGeral: novaMedia, status: novoStatus };
      }
      return aluno;
    }));
  };

  const STATUS_COLORS = {
    Excelente: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    Bom: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    Regular: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    Crítico: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
  };

  const alunoSelecionado = alunos.find(a => a.id === selectedAlunoId);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <div className="bg-indigo-600 p-2 rounded-xl text-white"><BookOpen size={20} /></div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400">EduPulse</span>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <button onClick={() => setCurrentView('dashboard')} className={currentView === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500'}>Dashboard</button>
            <button onClick={() => setCurrentView('alunos')} className={currentView === 'alunos' || currentView === 'perfil-aluno' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500'}>Alunos (5)</button>
            <button onClick={() => setCurrentView('atividades')} className={currentView === 'atividades' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500'}>Atividades</button>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="p-6 max-w-7xl mx-auto w-full">
        
        {/* VIEW: DASHBOARD */}
        {currentView === 'dashboard' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Painel da Turma</h1>
              <p className="text-slate-400 text-xs">Dados consolidados do grupo de 5 alunos.</p>
            </div>

            {/* Metricas Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                <div><p className="text-xs text-slate-400 uppercase font-medium">Alunos</p><h3 className="text-2xl font-bold">{metricas.totalAlunos}</h3></div>
                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-lg"><Users size={20} /></div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                <div><p className="text-xs text-slate-400 uppercase font-medium">Média Geral</p><h3 className="text-2xl font-bold text-indigo-500">{metricas.mediaGeralTurma}</h3></div>
                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg"><Award size={20} /></div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                <div><p className="text-xs text-slate-400 uppercase font-medium">Feitas</p><h3 className="text-2xl font-bold text-emerald-500">{metricas.concluidas}</h3></div>
                <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-lg"><CheckCircle size={20} /></div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                <div><p className="text-xs text-slate-400 uppercase font-medium">Atenção</p><h3 className="text-2xl font-bold text-red-500">{metricas.criticos}</h3></div>
                <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg"><AlertTriangle size={20} /></div>
              </div>
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-5 rounded-xl border shadow-sm">
                <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><BarChart3 size={16} className="text-indigo-500"/> Desempenho Comparativo Geral</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={alunos}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#334155" : "#e2e8f0"} />
                      <XAxis dataKey="nome" tickFormatter={(v) => v.split(' ')[0]} stroke="#94a3b8" fontSize={11} />
                      <YAxis domain={[0, 10]} stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={darkMode ? {backgroundColor: '#1e293b', borderColor: '#475569', color: '#fff'} : {}}/>
                      <Bar dataKey="mediaGeral" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Média"/>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border shadow-sm flex flex-col justify-between">
                <h3 className="font-semibold text-sm flex items-center gap-2"><PieIcon size={16} className="text-purple-500"/> Entrega de Atividades</h3>
                <div className="h-44 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[{ name: 'Feitas', value: metricas.concluidas }, { name: 'Pendentes', value: metricas.pendentes }, { name: 'Atrasadas', value: metricas.atrasadas }]} innerRadius={50} outerRadius={65} paddingAngle={4} dataKey="value">
                        <Cell fill="#10b981" /><Cell fill="#f59e0b" /><Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute text-center">
                    <p className="text-xl font-bold">{parseFloat(((metricas.concluidas / atividades.length) * 100 || 0).toFixed(0))}%</p>
                    <p className="text-[10px] text-slate-400">Total Concluído</p>
                  </div>
                </div>
                <div className="flex justify-around text-xs text-slate-400 pt-2 border-t dark:border-slate-700">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> {metricas.concluidas} Feitas</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> {metricas.pendentes} Pends</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> {metricas.atrasadas} Atrs</span>
                </div>
              </div>
            </div>

            {/* Listas Inferiores */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border shadow-sm">
                <h3 className="font-semibold text-sm mb-3 text-indigo-500"><Award size={16} className="inline mr-1" /> Classificação (Notas)</h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {metricas.ranking.map((aluno, idx) => (
                    <div key={aluno.id} className="flex items-center justify-between py-2.5">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold w-5 text-slate-400">#{idx+1}</span>
                        <img src={aluno.avatar} alt="" className="w-7 h-7 rounded-full bg-slate-100" />
                        <span className="text-xs font-medium">{aluno.nome}</span>
                      </div>
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{aluno.mediaGeral}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border shadow-sm">
                <h3 className="font-semibold text-sm mb-3 text-amber-500"><AlertTriangle size={16} className="inline mr-1"/> Necessitam de Apoio</h3>
                <div className="space-y-2">
                  {alunos.filter(a => a.status === 'Crítico' || a.status === 'Regular').map(aluno => (
                    <div key={aluno.id} className="p-2.5 bg-amber-50 dark:bg-yellow-950/10 rounded-lg border border-amber-100 dark:border-yellow-900/20 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold">{aluno.nome}</p>
                        <p className="text-slate-400 text-[11px]">Média: {aluno.mediaGeral} • Presença: {aluno.presenca}%</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_COLORS[aluno.status]}`}>{aluno.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: LISTA DE ALUNOS */}
        {currentView === 'alunos' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border shadow-sm flex gap-3 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input type="text" placeholder="Filtrar por nome..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border rounded-lg" />
              </div>
              <select value={filtroTurma} onChange={e => setFiltroTurma(e.target.value)} className="text-xs bg-slate-50 dark:bg-slate-900 border p-1.5 rounded-lg">
                <option value="Todos">Todas as Turmas</option>
                {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl border overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-slate-50/50 dark:bg-slate-900/50 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      <th className="py-3 px-4">Nome do Aluno</th>
                      <th className="py-3 px-3">Turma</th>
                      <th className="py-3 px-3">Frequência</th>
                      <th className="py-3 px-3">Média Geral</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4 text-center">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-xs">
                    {alunosFiltrados.map(aluno => (
                      <tr key={aluno.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="py-2.5 px-4 flex items-center gap-2.5">
                          <img src={aluno.avatar} alt="" className="w-8 h-8 rounded-full bg-slate-100" />
                          <span className="font-medium">{aluno.nome}</span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-400">{aluno.turma}</td>
                        <td className="py-2.5 px-3 font-semibold">{aluno.presenca}%</td>
                        <td className="py-2.5 px-3 font-bold text-indigo-600 dark:text-indigo-400">{aluno.mediaGeral}</td>
                        <td className="py-2.5 px-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_COLORS[aluno.status]}`}>{aluno.status}</span></td>
                        <td className="py-2.5 px-4 text-center">
                          <button onClick={() => { setSelectedAlunoId(aluno.id); setCurrentView('perfil-aluno'); }} className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs py-1 px-2.5 rounded-md font-medium hover:bg-indigo-600 hover:text-white transition-all">Notas & Perfil</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: PERFIL INDIVIDUAL & ALTERAÇÃO DE NOTAS */}
        {currentView === 'perfil-aluno' && alunoSelecionado && (
          <div className="space-y-6 animate-fadeIn">
            <button onClick={() => setCurrentView('alunos')} className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
              <ArrowLeft size={14} /> Voltar para a lista
            </button>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={alunoSelecionado.avatar} alt="" className="w-14 h-14 rounded-full border border-indigo-500 bg-slate-100" />
                <div>
                  <h2 className="text-xl font-bold">{alunoSelecionado.nome}</h2>
                  <p className="text-slate-400 text-xs">{alunoSelecionado.turma}</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="text-center"><p className="text-[10px] text-slate-400 font-bold uppercase">MÉDIA</p><p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{alunoSelecionado.mediaGeral}</p></div>
                <div className="text-center"><p className="text-[10px] text-slate-400 font-bold uppercase">PRESENÇA</p><p className="text-2xl font-black text-emerald-500">{alunoSelecionado.presenca}%</p></div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Painel de Digitação */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-5 rounded-xl border shadow-sm space-y-4">
                <h3 className="font-bold text-sm flex items-center gap-2"><Percent size={16} className="text-indigo-500"/> Alterar Notas Dinamicamente (De 0.0 a 10.0)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DISCIPLINAS.map(disciplina => (
                    <div key={disciplina} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <span className="font-medium text-xs">{disciplina}</span>
                      <input 
                        type="number" 
                        min="0" 
                        max="10" 
                        step="0.1" 
                        value={alunoSelecionado.notas[disciplina] ?? ''} 
                        onChange={e => handleUpdateNota(alunoSelecionado.id, disciplina, e.target.value)} 
                        className="w-16 text-center py-1 border rounded-md font-bold bg-white dark:bg-slate-800 text-xs" 
                      />
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <h4 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Parecer Geral do Orientador</h4>
                  <p className="text-xs italic text-slate-500 dark:text-slate-300">"{alunoSelecionado.comentarioProfessor}"</p>
                </div>
              </div>

              {/* Gráfico Analítico Lateral */}
              <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border shadow-sm flex flex-col justify-between">
                <h3 className="font-bold text-xs flex items-center gap-2 mb-3"><LineIcon size={14} className="text-purple-500"/> Curva de Desempenho</h3>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={Object.entries(alunoSelecionado.notas).map(([materia, nota]) => ({ materia, nota }))}>
                      <CartesianGrid strokeDasharray="2 2" stroke={darkMode ? "#334155" : "#f1f5f9"} />
                      <XAxis dataKey="materia" tickFormatter={v => v.slice(0,3)} stroke="#94a3b8" fontSize={10} />
                      <YAxis domain={[0, 10]} stroke="#94a3b8" fontSize={10} width={15} />
                      <Tooltip />
                      <Line type="monotone" dataKey="nota" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }}/>
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[10px] text-center text-slate-400 mt-2">Gráfico atualizado em tempo real conforme as notas mudam.</p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: ATIVIDADES */}
        {currentView === 'atividades' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold">Planejamento e Atividades</h1>
                <p className="text-slate-400 text-xs">Prazos e acompanhamento de tarefas complementares.</p>
              </div>
              <button onClick={() => setShowAtividadeModal(true)} className="flex items-center gap-1 bg-indigo-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-indigo-700 transition-all"><Plus size={14}/> Nova Atividade</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {atividades.map(atv => (
                <div key={atv.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-indigo-500 uppercase">{atv.disciplina}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${
                        atv.status === 'realizada' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                        atv.status === 'atrasada' ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400'
                      }`}>{atv.status}</span>
                    </div>
                    <h3 className="font-bold text-base mt-1">{atv.nome}</h3>
                    <p className="text-[11px] text-slate-400">Entrega: {atv.dataEntrega} • Peso: {atv.peso}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-300 mt-2 line-clamp-2">{atv.descricao}</p>
                  </div>
                  <div className="mt-4 pt-2 border-t dark:border-slate-700 flex justify-end">
                    <select 
                      value={atv.status} 
                      onChange={e => setAtividades(prev => prev.map(a => a.id === atv.id ? { ...a, status: e.target.value } : a))} 
                      className="text-xs border p-1 rounded-md bg-slate-50 dark:bg-slate-900"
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
      </main>

      {/* MODAL: NOVA ATIVIDADE */}
      {showAtividadeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 max-w-sm w-full p-5 rounded-xl space-y-4 shadow-xl">
            <h2 className="text-base font-bold">Adicionar Nova Atividade</h2>
            <form onSubmit={handleAddAtividade} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Título</label>
                <input required type="text" placeholder="Ex: Prova Bimestral" value={novaAtividade.nome} onChange={e => setNovaAtividade({ ...novaAtividade, nome: e.target.value })} className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Matéria</label>
                  <select value={novaAtividade.disciplina} onChange={e => setNovaAtividade({ ...novaAtividade, disciplina: e.target.value })} className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900">
                    {DISCIPLINAS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Peso</label>
                  <input type="number" min="1" max="5" value={novaAtividade.peso} onChange={e => setNovaAtividade({ ...novaAtividade, peso: parseFloat(e.target.value) })} className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Data Limite</label>
                <input required type="date" value={novaAtividade.dataEntrega} onChange={e => setNovaAtividade({ ...novaAtividade, dataEntrega: e.target.value })} className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Detalhes</label>
                <textarea rows="2" placeholder="Descreva brevemente os tópicos avaliados..." value={novaAtividade.descricao} onChange={e => setNovaAtividade({ ...novaAtividade, descricao: e.target.value })} className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-900"></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAtividadeModal(false)} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}