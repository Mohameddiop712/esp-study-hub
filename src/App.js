import React, { useState, useEffect } from 'react';
import { BookOpen, FileText, ClipboardList, MessageSquare, Upload, Search, Menu, X, Home, ChevronRight, Download, Trash2, File, Loader, Star, ThumbsUp, ThumbsDown, Grid, List, Filter, Eye, MessageCircle, BarChart3, User, Settings, TrendingUp, Clock } from 'lucide-react';

const subjects = [
  { id: 1, name: "Administration des Services Réseaux", code: "ASR", color: "bg-blue-500" },
  { id: 2, name: "Systèmes d'Exploitation", code: "SE", color: "bg-purple-500" },
  { id: 3, name: "Gestion de l'entreprise", code: "GE", color: "bg-green-500" },
  { id: 4, name: "Gestion de Projet", code: "GP", color: "bg-yellow-500" },
  { id: 5, name: "Programmation Back-end", code: "PBE", color: "bg-red-500" },
  { id: 6, name: "Modélisation des SI", code: "MSI", color: "bg-indigo-500" },
  { id: 7, name: "Anglais des affaires", code: "ANG", color: "bg-pink-500" },
  { id: 8, name: "Programmation orientée-objet", code: "POO", color: "bg-orange-500" },
  { id: 9, name: "Statistiques", code: "STAT", color: "bg-teal-500" },
  { id: 10, name: "Entrepreneuriat et Innovation", code: "EI", color: "bg-cyan-500" },
  { id: 11, name: "Recherche opérationnelle", code: "RO", color: "bg-violet-500" }
];

const categories = [
  { id: 'cours', name: 'Cours', icon: BookOpen, desc: 'Documents de cours' },
  { id: 'td', name: 'TD', icon: FileText, desc: 'Travaux dirigés' },
  { id: 'devoirs', name: 'Devoirs', icon: ClipboardList, desc: 'Examens passés' }
];

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMode, setChatMode] = useState('general');
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'Bonjour ! 👋 Je suis ton assistant d\'études IA. Je peux t\'aider à comprendre les cours, résoudre les TD, ou expliquer les devoirs. Pose-moi tes questions !' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [allDocuments, setAllDocuments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [filterType, setFilterType] = useState('all');
  const [currentUser, setCurrentUser] = useState({ name: 'Étudiant', id: 1 });
  const [showUserModal, setShowUserModal] = useState(false);
  const [userName, setUserName] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState('');

  // Simule le stockage local pour la version standalone
  const storage = {
    async get(key) {
      const item = localStorage.getItem(key);
      return item ? { value: item } : null;
    },
    async set(key, value) {
      localStorage.setItem(key, value);
    }
  };

  useEffect(() => {
    loadAllDocuments();
    loadFavorites();
    loadComments();
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [selectedSubject, selectedCategory]);

  const loadAllDocuments = async () => {
    const docs = [];
    for (let subject of subjects) {
      for (let category of categories) {
        try {
          const key = `docs_${subject.id}_${category.id}`;
          const result = await storage.get(key);
          if (result && result.value) {
            const subjectDocs = JSON.parse(result.value);
            docs.push(...subjectDocs);
          }
        } catch (error) {
          continue;
        }
      }
    }
    setAllDocuments(docs);
  };

  const loadDocuments = async () => {
    if (!selectedSubject || !selectedCategory) return;
    try {
      const key = `docs_${selectedSubject.id}_${selectedCategory.id}`;
      const result = await storage.get(key);
      if (result && result.value) {
        setDocuments(JSON.parse(result.value));
      } else {
        setDocuments([]);
      }
    } catch (error) {
      setDocuments([]);
    }
  };

  const loadFavorites = async () => {
    try {
      const result = await storage.get('favorites');
      if (result && result.value) {
        setFavorites(JSON.parse(result.value));
      }
    } catch (error) {
      setFavorites([]);
    }
  };

  const loadComments = async () => {
    try {
      const result = await storage.get('comments');
      if (result && result.value) {
        setComments(JSON.parse(result.value));
      }
    } catch (error) {
      setComments({});
    }
  };

  const saveDocuments = async (docs) => {
    const key = `docs_${selectedSubject.id}_${selectedCategory.id}`;
    await storage.set(key, JSON.stringify(docs));
    await loadAllDocuments();
  };

  const saveFavorites = async (favs) => {
    await storage.set('favorites', JSON.stringify(favs));
    setFavorites(favs);
  };

  const saveComments = async (comms) => {
    await storage.set('comments', JSON.stringify(comms));
    setComments(comms);
  };

  const handleFileUpload = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);

    try {
      const newDocs = [];
      for (let file of files) {
        const reader = new FileReader();
        const fileData = await new Promise((resolve, reject) => {
          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const doc = {
          id: Date.now() + Math.random(),
          name: file.name,
          type: file.type,
          size: file.size,
          data: fileData,
          uploadDate: new Date().toISOString(),
          subject: selectedSubject.name,
          subjectId: selectedSubject.id,
          category: selectedCategory.name,
          categoryId: selectedCategory.id,
          uploadedBy: currentUser?.name || 'Anonyme',
          votes: { up: 0, down: 0 }
        };
        newDocs.push(doc);
      }

      const updatedDocs = [...documents, ...newDocs];
      setDocuments(updatedDocs);
      await saveDocuments(updatedDocs);
    } catch (error) {
      alert('Erreur lors de l\'upload: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleVote = async (docId, voteType) => {
    const updatedDocs = documents.map(doc => {
      if (doc.id === docId) {
        const newVotes = { ...doc.votes };
        newVotes[voteType] = (newVotes[voteType] || 0) + 1;
        return { ...doc, votes: newVotes };
      }
      return doc;
    });
    setDocuments(updatedDocs);
    await saveDocuments(updatedDocs);
  };

  const toggleFavorite = async (docId) => {
    const newFavorites = favorites.includes(docId)
      ? favorites.filter(id => id !== docId)
      : [...favorites, docId];
    await saveFavorites(newFavorites);
  };

  const handleAddComment = async (docId) => {
    if (!newComment.trim() || !currentUser) return;
    
    const comment = {
      id: Date.now(),
      docId,
      author: currentUser.name,
      text: newComment,
      date: new Date().toISOString()
    };

    const newComments = {
      ...comments,
      [docId]: [...(comments[docId] || []), comment]
    };

    await saveComments(newComments);
    setNewComment('');
  };

  const handleDeleteDocument = async (docId) => {
    if (!window.confirm('Supprimer ce document ?')) return;
    const updatedDocs = documents.filter(d => d.id !== docId);
    setDocuments(updatedDocs);
    await saveDocuments(updatedDocs);
  };

  const handleDownloadDocument = (doc) => {
    const link = document.createElement('a');
    link.href = doc.data;
    link.download = doc.name;
    link.click();
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    
    const userMessage = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    
    // Simulation de réponse (sans API externe pour la version standalone)
    setTimeout(() => {
      const responses = [
        "Je comprends ta question. Pour t'aider au mieux, peux-tu me donner plus de détails ?",
        "C'est une excellente question ! Voici ce que je peux te dire : ce concept est important pour comprendre...",
        "Pour résoudre cet exercice, commençons par identifier les données. Ensuite...",
        "Bien sûr ! Laisse-moi t'expliquer étape par étape..."
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setChatMessages(prev => [...prev, { role: 'assistant', content: randomResponse }]);
    }, 1000);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getRecentDocuments = () => {
    return [...allDocuments].sort((a, b) => 
      new Date(b.uploadDate) - new Date(a.uploadDate)
    ).slice(0, 5);
  };

  const getTopDocuments = () => {
    return [...allDocuments].sort((a, b) => 
      ((b.votes?.up || 0) - (b.votes?.down || 0)) - ((a.votes?.up || 0) - (a.votes?.down || 0))
    ).slice(0, 5);
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || 
      doc.type.includes(filterType) ||
      (filterType === 'favorites' && favorites.includes(doc.id));
    return matchesSearch && matchesFilter;
  });

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <h1 className="text-4xl font-bold mb-2">Bienvenue {currentUser?.name} ! 👋</h1>
        <p className="text-lg opacity-90">Tableau de bord ESP Study Hub</p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <BookOpen className="w-8 h-8 text-blue-600" />
            <span className="text-3xl font-bold text-gray-800">{allDocuments.length}</span>
          </div>
          <p className="text-gray-600 font-medium">Documents totaux</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <Star className="w-8 h-8 text-yellow-500" />
            <span className="text-3xl font-bold text-gray-800">{favorites.length}</span>
          </div>
          <p className="text-gray-600 font-medium">Favoris</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <FileText className="w-8 h-8 text-green-600" />
            <span className="text-3xl font-bold text-gray-800">{subjects.length}</span>
          </div>
          <p className="text-gray-600 font-medium">Matières</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-purple-600" />
            <span className="text-3xl font-bold text-gray-800">{Object.keys(comments).length}</span>
          </div>
          <p className="text-gray-600 font-medium">Commentaires</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            Documents récents
          </h3>
          <div className="space-y-2">
            {getRecentDocuments().length === 0 ? (
              <p className="text-gray-500 text-sm">Aucun document récent</p>
            ) : (
              getRecentDocuments().map(doc => (
                <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                  <File className="w-5 h-5 text-blue-600" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{doc.name}</p>
                    <p className="text-xs text-gray-500">{doc.subject}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-green-600" />
            Documents populaires
          </h3>
          <div className="space-y-2">
            {getTopDocuments().length === 0 ? (
              <p className="text-gray-500 text-sm">Aucun document populaire</p>
            ) : (
              getTopDocuments().map(doc => (
                <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                  <File className="w-5 h-5 text-green-600" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{doc.name}</p>
                    <p className="text-xs text-gray-500">
                      👍 {doc.votes?.up || 0} 👎 {doc.votes?.down || 0}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Matières</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map(subject => (
            <button
              key={subject.id}
              onClick={() => { setSelectedSubject(subject); setCurrentView('subject'); }}
              className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all border-2 border-gray-100 hover:border-blue-300 text-left group"
            >
              <div className={`w-12 h-12 ${subject.color} rounded-lg flex items-center justify-center text-white font-bold text-lg mb-3`}>
                {subject.code}
              </div>
              <h3 className="font-semibold text-gray-800 group-hover:text-blue-600">
                {subject.name}
              </h3>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSubject = () => (
    <div className="space-y-6">
      <button 
        onClick={() => setCurrentView('dashboard')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
      >
        ← Retour au tableau de bord
      </button>

      <div className={`${selectedSubject.color} rounded-2xl p-8 text-white`}>
        <div className="flex items-center gap-4 mb-2">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center text-2xl font-bold">
            {selectedSubject.code}
          </div>
          <h1 className="text-3xl font-bold">{selectedSubject.name}</h1>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => { setSelectedCategory(cat); setCurrentView('documents'); }}
            className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all border-2 border-gray-100 hover:border-blue-300 text-left group"
          >
            <cat.icon className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">{cat.name}</h3>
            <p className="text-gray-600">{cat.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );

  const renderDocuments = () => (
    <div className="space-y-6">
      <button 
        onClick={() => setCurrentView('subject')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
      >
        ← Retour
      </button>

      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-4">{selectedCategory.name} - {selectedSubject.name}</h2>
        
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="all">Tous</option>
            <option value="pdf">PDF</option>
            <option value="image">Images</option>
            <option value="favorites">Favoris</option>
          </select>

          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>

          <label className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 cursor-pointer flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload
            <input 
              type="file" 
              multiple 
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
            <p className="text-yellow-800">📦 Aucun document trouvé</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
            {filteredDocuments.map(doc => (
              <div key={doc.id} className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4 hover:border-blue-300 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-800 truncate">{doc.name}</h4>
                    <p className="text-sm text-gray-500">{formatFileSize(doc.size)}</p>
                    <p className="text-xs text-gray-400">Par {doc.uploadedBy}</p>
                  </div>
                  <button
                    onClick={() => toggleFavorite(doc.id)}
                    className={`p-2 rounded-lg ${favorites.includes(doc.id) ? 'text-yellow-500' : 'text-gray-400'}`}
                  >
                    <Star className="w-5 h-5" fill={favorites.includes(doc.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <button
                    onClick={() => handleVote(doc.id, 'up')}
                    className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {doc.votes?.up || 0}
                  </button>
                  <button
                    onClick={() => handleVote(doc.id, 'down')}
                    className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm"
                  >
                    <ThumbsDown className="w-4 h-4" />
                    {doc.votes?.down || 0}
                  </button>
                  <button
                    onClick={() => setPreviewDoc(doc)}
                    className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    Aperçu
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleDownloadDocument(doc)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Télécharger
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">E</div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">ESP Study Hub</h1>
              <p className="text-xs text-gray-600">LGLSI-2B</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button onClick={() => setCurrentView('dashboard')} className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors">
              <BarChart3 className="w-5 h-5" />
              Dashboard
            </button>
            <button onClick={() => setShowChat(!showChat)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <MessageSquare className="w-5 h-5" />
              Assistant IA
            </button>
            {currentUser && (
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                <User className="w-5 h-5" />
                {currentUser.name}
              </div>
            )}
          </div>

          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t px-4 py-3 space-y-2">
            <button 
              onClick={() => { setCurrentView('dashboard'); setIsMobileMenuOpen(false); }}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors text-left"
            >
              <BarChart3 className="w-5 h-5" />
              Dashboard
            </button>
            <button 
              onClick={() => { setShowChat(!showChat); setIsMobileMenuOpen(false); }}
              className="w-full flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-left"
            >
              <MessageSquare className="w-5 h-5" />
              Assistant IA
            </button>
            {currentUser && (
              <div className="w-full flex items-center gap-2 px-4 py-3 bg-gray-100 rounded-lg">
                <User className="w-5 h-5" />
                {currentUser.name}
              </div>
            )}
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'subject' && renderSubject()}
        {currentView === 'documents' && renderDocuments()}
      </main>

      {showChat && (
        <div className="fixed bottom-4 right-4 w-96 h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border-2">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-6 h-6" />
                <div>
                  <h3 className="font-bold">Assistant IA </h3>
                  <p className="text-xs opacity-90">ESP Study Hub</p>
                </div>
              </div>
              <button onClick={() => setShowChat(false)} className="hover:bg-white/20 p-1 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setChatMode('general')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm ${chatMode === 'general' ? 'bg-white text-blue-600' : 'bg-white/20'}`}
              >
                💬 Général
              </button>
              <button
                onClick={() => setChatMode('solver')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm ${chatMode === 'solver' ? 'bg-white text-blue-600' : 'bg-white/20'}`}
              >
                🧮 Résolveur
              </button>
            </div>
          </div> <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-xl ${
              msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isChatLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 p-3 rounded-xl flex items-center gap-2">
              <Loader className="w-4 h-4 animate-spin" />Je réfléchis...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={chatMode === 'solver' ? 'Décris ton exercice...' : 'Pose ta question...'}
            disabled={isChatLoading}
            className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
          />
          <button 
            onClick={handleSendMessage}
            disabled={isChatLoading || !chatInput.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isChatLoading ? <Loader className="w-5 h-5 animate-spin" /> : 'Envoyer'}
          </button>
        </div>
      </div>
    </div>
  )}

  {previewDoc && (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setPreviewDoc(null)}>
      <div className="bg-white rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">{previewDoc.name}</h2>
          <button onClick={() => setPreviewDoc(null)} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        {previewDoc.type.includes('image') ? (
          <img src={previewDoc.data} alt={previewDoc.name} className="w-full rounded-lg" />
        ) : previewDoc.type.includes('pdf') ? (
          <embed src={previewDoc.data} type="application/pdf" className="w-full h-[600px] rounded-lg" />
        ) : (
          <p className="text-gray-600">Aperçu non disponible pour ce type de fichier</p>
        )}

        <div className="mt-6 border-t pt-6">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Commentaires ({(comments[previewDoc.id] || []).length})
          </h3>
          
          <div className="space-y-3 mb-4 max-h-40 overflow-y-auto">
            {(comments[previewDoc.id] || []).map(comment => (
              <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <User className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-sm">{comment.author}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(comment.date).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{comment.text}</p>
              </div>
            ))}
          </div>

          {currentUser && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddComment(previewDoc.id)}
                placeholder="Ajoute un commentaire..."
                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => handleAddComment(previewDoc.id)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Envoyer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )}
</div> );
}

export default App;