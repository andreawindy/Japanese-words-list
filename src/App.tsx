import { useState, useCallback, useMemo, useEffect, ChangeEvent } from 'react';
import { Shuffle, Search, BookOpen, CheckCircle2, Download, Upload, ChevronUp, LayoutPanelTop } from 'lucide-react';
import { ALL_DATA, N1_DATA, N2_DATA, N3_DATA, N4_DATA, N5_DATA, VocabItem } from './data';

const TABS = [
  { id: 'all', label: '全部 (All)', data: ALL_DATA },
  { id: 'n1', label: 'N1', data: N1_DATA },
  { id: 'n2', label: 'N2', data: N2_DATA },
  { id: 'n3', label: 'N3', data: N3_DATA },
  { id: 'n4', label: 'N4', data: N4_DATA },
  { id: 'n5', label: 'N5', data: N5_DATA },
];

const DEFAULT_PROMPT = "Prompt：根据下面的单词表，按顺序从第一个开始，针对当前单词，请给出一个日语例句。例句中所有的汉字标注平假名（Hiragana），确保我能准确跟读。我每跟读完一句，请你直接给出下一个单词的例句。";

export default function App() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isShuffling, setIsShuffling] = useState(false);
  const [hideReading, setHideReading] = useState(false);
  const [hideMeaning, setHideMeaning] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('japanese_vocab_columns');
    return saved ? JSON.parse(saved) : {
      index: true,
      expression: true,
      reading: true,
      meaning: true,
      level: true,
      action: true
    };
  });
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(() => {
    return localStorage.getItem('japanese_vocab_header_collapsed') === 'true';
  });
  const [promptText, setPromptText] = useState(() => {
    return localStorage.getItem('japanese_vocab_prompt') || DEFAULT_PROMPT;
  });
  const [masteryCounts, setMasteryCounts] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('japanese_vocab_mastery');
    return saved ? JSON.parse(saved) : {};
  });

  // Save prompt to localStorage
  useEffect(() => {
    localStorage.setItem('japanese_vocab_prompt', promptText);
  }, [promptText]);

  // Save mastery to localStorage
  useEffect(() => {
    localStorage.setItem('japanese_vocab_mastery', JSON.stringify(masteryCounts));
  }, [masteryCounts]);

  // Save column visibility to localStorage
  useEffect(() => {
    localStorage.setItem('japanese_vocab_columns', JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  // Save header collapse state
  useEffect(() => {
    localStorage.setItem('japanese_vocab_header_collapsed', String(isHeaderCollapsed));
  }, [isHeaderCollapsed]);
  
  // Store shuffled versions
  const [shuffledDataMap, setShuffledDataMap] = useState<Record<string, VocabItem[]>>({});

  // Reset search when tab changes
  useEffect(() => {
    setSearchTerm('');
  }, [activeTab]);

  const currentBaseData = useMemo(() => {
    const tab = TABS.find(t => t.id === activeTab);
    return tab ? tab.data : [];
  }, [activeTab]);

  const currentDisplayData = useMemo(() => {
    return shuffledDataMap[activeTab] || currentBaseData;
  }, [activeTab, shuffledDataMap, currentBaseData]);

  const filteredData = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return currentDisplayData;
    return currentDisplayData.filter(item => 
      item.expression.toLowerCase().includes(term) ||
      item.reading.toLowerCase().includes(term) ||
      item.meaning.toLowerCase().includes(term)
    );
  }, [currentDisplayData, searchTerm]);

  const shuffleRows = useCallback(() => {
    setIsShuffling(true);
    const shuffled = [...currentDisplayData].sort((a, b) => {
      const scoreA = Math.random() + (masteryCounts[a.id] || 0) * 0.5;
      const scoreB = Math.random() + (masteryCounts[b.id] || 0) * 0.5;
      return scoreA - scoreB;
    });
    setShuffledDataMap(prev => ({ ...prev, [activeTab]: shuffled }));
    setTimeout(() => setIsShuffling(false), 300);
  }, [currentDisplayData, activeTab, masteryCounts]);

  const incrementMastery = (id: string) => {
    setMasteryCounts(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const exportData = () => {
    const data = {
      prompt: localStorage.getItem('japanese_vocab_prompt'),
      mastery: localStorage.getItem('japanese_vocab_mastery')
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `japanese_vocab_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.prompt) setPromptText(json.prompt);
        if (json.mastery) setMasteryCounts(JSON.parse(json.mastery));
        alert('数据导入成功！');
      } catch (err) {
        alert('导入失败：文件格式不正确');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const toggleColumn = (col: string) => {
    setVisibleColumns(prev => ({ ...prev, [col]: !prev[col] }));
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans selection:bg-orange-100">
      {/* Collapse Toggle Button (Floating) */}
      <button 
        onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
        className="fixed bottom-6 right-6 z-50 p-3 bg-orange-600 text-white rounded-full shadow-lg hover:bg-orange-700 transition-all active:scale-95 flex items-center justify-center"
        title={isHeaderCollapsed ? "展开顶部面板" : "收起顶部面板"}
      >
        {isHeaderCollapsed ? <LayoutPanelTop className="w-6 h-6" /> : <ChevronUp className="w-6 h-6" />}
      </button>

      {/* Prompt Section */}
      {!isHeaderCollapsed && (
        <div className="bg-orange-50 border-b border-orange-100 p-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[10px] font-black text-orange-700 uppercase tracking-widest">
                AI 学习指令 (Prompt)
              </label>
              <span className="text-[10px] text-orange-400 font-medium">内容自动保存</span>
            </div>
            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full p-3 text-sm bg-white border border-orange-200 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none h-24 text-gray-700 leading-relaxed"
              placeholder="输入你的 Prompt..."
            />
          </div>
        </div>
      )}

      {/* Sticky Header for Controls */}
      <div className={`sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm transition-all ${isHeaderCollapsed ? 'py-1' : 'px-4 py-3'}`}>
        <div className="max-w-7xl mx-auto">
          {!isHeaderCollapsed ? (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-orange-600" />
                  <h1 className="text-lg font-bold">日语单词库 ({filteredData.length})</h1>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex bg-gray-100 rounded p-0.5 mr-2">
                    <button 
                      onClick={exportData}
                      className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-white rounded transition-all"
                      title="导出备份数据"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <label className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-white rounded transition-all cursor-pointer" title="导入备份数据">
                      <Upload className="w-4 h-4" />
                      <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                    </label>
                  </div>

                  <button 
                    onClick={shuffleRows}
                    disabled={isShuffling}
                    className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 text-white rounded text-sm font-bold hover:bg-black disabled:opacity-50"
                  >
                    <Shuffle className={`w-3.5 h-3.5 ${isShuffling ? 'animate-spin' : ''}`} />
                    随机打乱
                  </button>
                  
                  <div className="flex border border-gray-200 rounded overflow-hidden">
                    <button 
                      onClick={() => setHideReading(!hideReading)}
                      className={`px-3 py-1.5 text-xs font-bold transition-colors ${hideReading ? 'bg-orange-500 text-white' : 'bg-white text-gray-600'}`}
                    >
                      {hideReading ? '模糊读音' : '显示读音'}
                    </button>
                    <button 
                      onClick={() => setHideMeaning(!hideMeaning)}
                      className={`px-3 py-1.5 text-xs font-bold border-l border-gray-200 transition-colors ${hideMeaning ? 'bg-orange-500 text-white' : 'bg-white text-gray-600'}`}
                    >
                      {hideMeaning ? '模糊意思' : '显示意思'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-50 pt-2">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">显示列:</span>
                {[
                  { id: 'index', label: '#' },
                  { id: 'expression', label: '词汇' },
                  { id: 'reading', label: '读音' },
                  { id: 'meaning', label: '意思' },
                  { id: 'level', label: '级别' },
                  { id: 'action', label: '操作' },
                ].map(col => (
                  <button
                    key={col.id}
                    onClick={() => toggleColumn(col.id)}
                    className={`px-2 py-1 rounded text-[10px] font-bold border transition-all ${
                      visibleColumns[col.id] 
                        ? 'bg-gray-800 text-white border-gray-800' 
                        : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {col.label}
                  </button>
                ))}
              </div>

              <nav className="mt-2 flex gap-1 overflow-x-auto no-scrollbar border-t border-gray-50 pt-2">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-orange-100 text-orange-700' : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                    {tab.label} ({tab.data.length})
                  </button>
                ))}
              </nav>

              <div className="mt-2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="搜索单词、假名或释义..." 
                  className="w-full pl-9 pr-4 py-1.5 bg-gray-100 border-none rounded text-sm focus:ring-2 focus:ring-orange-500 transition-all"
                />
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between px-4 h-10">
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center gap-1.5 shrink-0">
                  <BookOpen className="w-4 h-4 text-orange-600" />
                  <span className="text-xs font-bold text-gray-700">{TABS.find(t => t.id === activeTab)?.label}</span>
                </div>
                <div className="h-4 w-px bg-gray-200 shrink-0"></div>
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                  <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="快速搜索..." 
                    className="w-full pl-7 pr-3 py-1 bg-gray-50 border-none rounded text-[11px] focus:ring-1 focus:ring-orange-500 transition-all"
                  />
                </div>
              </div>
              <button 
                onClick={() => setIsHeaderCollapsed(false)}
                className="text-[10px] font-bold text-orange-600 hover:bg-orange-50 px-2 py-1 rounded transition-all shrink-0 ml-2"
              >
                展开工具栏
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Table Area */}
      <main className="max-w-7xl mx-auto p-2">
        <div className="border border-gray-200 rounded overflow-hidden">
          <table className="w-full border-collapse bg-white table-fixed">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-[10px] uppercase tracking-wider">
                {visibleColumns.index && <th className="w-12 p-2 font-bold">#</th>}
                {visibleColumns.expression && <th className="p-2 text-left font-bold">词汇</th>}
                {visibleColumns.reading && <th className="p-2 text-left font-bold">读音</th>}
                {visibleColumns.meaning && <th className="p-2 text-left font-bold">意思</th>}
                {visibleColumns.level && <th className="w-16 p-2 font-bold">级别</th>}
                {visibleColumns.action && <th className="w-20 p-2 font-bold">操作</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.map((row, index) => (
                <tr key={row.id} className="hover:bg-gray-50 group">
                  {visibleColumns.index && <td className="p-2 text-center text-[10px] font-mono text-gray-400 border-r border-gray-50">{index + 1}</td>}
                  {visibleColumns.expression && <td className="p-2 font-bold text-gray-900 text-base leading-tight">{row.expression}</td>}
                  {visibleColumns.reading && (
                    <td className="p-2">
                      <span className={`text-orange-600 font-medium text-sm ${hideReading ? 'filter blur-md select-none opacity-20' : ''}`}>
                        {row.reading}
                      </span>
                    </td>
                  )}
                  {visibleColumns.meaning && (
                    <td className="p-2">
                      <span className={`text-xs text-gray-600 leading-tight ${hideMeaning ? 'filter blur-md select-none opacity-20' : ''}`}>
                        {row.meaning}
                      </span>
                    </td>
                  )}
                  {visibleColumns.level && (
                    <td className="p-2 text-center">
                      <span className="text-[9px] font-black px-1 py-0.5 rounded bg-gray-50 text-gray-400 border border-gray-100">
                        {row.level}
                      </span>
                    </td>
                  )}
                  {visibleColumns.action && (
                    <td className="p-2 text-center">
                      <button
                        onClick={() => incrementMastery(row.id)}
                        className={`flex flex-col items-center justify-center w-full gap-0.5 transition-all ${
                          (masteryCounts[row.id] || 0) > 0 
                            ? 'text-green-600' 
                            : 'text-gray-300 hover:text-green-500'
                        }`}
                        title={`已学会 ${masteryCounts[row.id] || 0} 次`}
                      >
                        <CheckCircle2 className={`w-4 h-4 ${(masteryCounts[row.id] || 0) > 0 ? 'fill-green-50' : ''}`} />
                        <span className="text-[8px] font-bold uppercase">
                          {(masteryCounts[row.id] || 0) > 0 ? `x${masteryCounts[row.id]}` : '学会'}
                        </span>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredData.length === 0 && (
          <div className="py-20 text-center text-gray-400 text-sm">
            没有找到匹配的单词
          </div>
        )}
      </main>
    </div>
  );
}
