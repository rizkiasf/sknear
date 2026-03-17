import { useState, useEffect, useMemo, useDeferredValue } from 'react';
import './index.css';

const SearchIcon = () => (
  <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const EmptyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const PaletteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
);

function App() {
  const [kamusBase, setKamusBase] = useState([]);
  const [userAddedWords, setUserAddedWords] = useState(() => {
    const saved = localStorage.getItem('userAddedWords');
    return saved ? JSON.parse(saved) : [];
  });

  const [userDeletedWords, setUserDeletedWords] = useState(() => {
    const saved = localStorage.getItem('userDeletedWords');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [filterMode, setFilterMode] = useState('awal'); // 'awal', 'akhir', 'tengah'
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });
  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('isAdmin') === 'true';
  });

  // State for Admin Managed Access
  const [validTokens, setValidTokens] = useState(() => {
    const saved = localStorage.getItem('validTokens');
    return saved ? JSON.parse(saved) : ['demo123']; // Default token
  });
  const [validAccounts, setValidAccounts] = useState(() => {
    const saved = localStorage.getItem('validAccounts');
    return saved ? JSON.parse(saved) : []; // Array of {user, pass}
  });

  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [addMsg, setAddMsg] = useState({ text: '', type: '' });

  // Theme States
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('userTheme') || 'theme-awal';
  });
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  // Apply Theme to Body Element dynamically
  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('userTheme', theme);
  }, [theme]);

  // Load kamus.json and LocalStorage data on initial mount
  useEffect(() => {

    // Fetch Base JSON
    fetch('/data/kamus.json')
      .then(res => res.json())
      .then(data => {
        setKamusBase(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Gagal memuat kamus:", err);
        setIsLoading(false);
      });
  }, []);

  // Compute final combined dictionary dictionary
  const combinedKamus = useMemo(() => {
    // 1. Combine Base JSON + User Added Words
    const combined = [...new Set([...kamusBase, ...userAddedWords])];
    // 2. Remove User Deleted Words
    return combined.filter(word => !userDeletedWords.includes(word));
  }, [kamusBase, userAddedWords, userDeletedWords]);

  const filteredWords = useMemo(() => {
    if (!deferredSearchTerm.trim()) return [];

    const term = deferredSearchTerm.toLowerCase();

    return combinedKamus.filter(word => {
      const lowerWord = word.toLowerCase();
      if (filterMode === 'awal') return lowerWord.startsWith(term);
      if (filterMode === 'akhir') return lowerWord.endsWith(term);
      if (filterMode === 'mode_x') return lowerWord.startsWith(term) && lowerWord.endsWith('x');
      if (filterMode === 'mode_f') return lowerWord.startsWith(term) && lowerWord.endsWith('f');
      if (filterMode === 'mode_z') return lowerWord.startsWith(term) && lowerWord.endsWith('z');
      if (filterMode === 'mode_y') return lowerWord.startsWith(term) && lowerWord.endsWith('y');
      return false;
    });
  }, [deferredSearchTerm, filterMode, combinedKamus]);

  // Handle Adding a new word
  const handleAddWord = (e) => {
    e.preventDefault();
    const wordToAdd = newWord.trim().toLowerCase();

    if (!wordToAdd) {
      setAddMsg({ text: 'Kata tidak boleh kosong!', type: 'error' });
      return;
    }

    if (wordToAdd.includes(' ')) {
      setAddMsg({ text: 'Hanya bisa 1 kata tanpa spasi.', type: 'error' });
      return;
    }

    if (combinedKamus.includes(wordToAdd)) {
      setAddMsg({ text: 'Kata ini sudah ada di kamus!', type: 'error' });
      return;
    }

    // Jika kata ada di deletedList, kembalikan dengan menghapusnya dari deleted list
    if (userDeletedWords.includes(wordToAdd)) {
      const updatedDeleted = userDeletedWords.filter(w => w !== wordToAdd);
      setUserDeletedWords(updatedDeleted);
      localStorage.setItem('userDeletedWords', JSON.stringify(updatedDeleted));
    } else {
      // Tambah ke added list
      const updatedAdded = [...userAddedWords, wordToAdd];
      setUserAddedWords(updatedAdded);
      localStorage.setItem('userAddedWords', JSON.stringify(updatedAdded));
    }

    setAddMsg({ text: `"${wordToAdd}" berhasil ditambahkan!`, type: 'success' });
    setNewWord('');

    // Clear success message after 3 seconds
    setTimeout(() => setAddMsg({ text: '', type: '' }), 3000);
  };

  // Handle Deleting a word
  const handleDeleteWord = (wordToDelete) => {
    wordToDelete = wordToDelete.toLowerCase();

    // Jika itu adalah kata tambahan pengguna, langsung hapus dari daftar tambahan
    if (userAddedWords.includes(wordToDelete)) {
      const updatedAdded = userAddedWords.filter(w => w !== wordToDelete);
      setUserAddedWords(updatedAdded);
      localStorage.setItem('userAddedWords', JSON.stringify(updatedAdded));
    } else {
      // Jika itu dari kamus dasar, tambahkan ke ke daftar deleted
      const updatedDeleted = [...userDeletedWords, wordToDelete];
      setUserDeletedWords(updatedDeleted);
      localStorage.setItem('userDeletedWords', JSON.stringify(updatedDeleted));
    }
  };

  const handleLogin = (e, username, password, token) => {
    e.preventDefault();

    // 1. Admin Login (Hardcoded)
    if (username === 'admin' && password === '12345') {
      setIsLoggedIn(true);
      setIsAdmin(true);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('isAdmin', 'true');
      return;
    }

    // 2. Token Login
    if (token && validTokens.includes(token)) {
      setIsLoggedIn(true);
      setIsAdmin(false);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('isAdmin', 'false');
      return;
    }

    // 3. Custom Account Login
    if (username && password) {
      const account = validAccounts.find(acc => acc.user === username && acc.pass === password);
      if (account) {
        setIsLoggedIn(true);
        setIsAdmin(false);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('isAdmin', 'false');
        return;
      }
    }

    alert('Kredensial atau Token tidak valid!');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setIsAdmin(false);
    setShowAdminPanel(false);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('isAdmin');
    setShowThemeMenu(false);
  };

  const highlightMatch = (word) => {
    if (!deferredSearchTerm.trim()) return word;

    const term = deferredSearchTerm.toLowerCase();
    const parts = word.split(new RegExp(`(${term})`, 'gi'));

    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === term ?
            <span key={index} className="match-highlight">{part}</span> : part
        )}
      </>
    );
  };

  return (
    <div className="app-container">
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <>
          <main>
            <div className="search-section">
              {searchTerm && (
                <div className="esc-hint">
                  PRESS <kbd>[ESC]</kbd> TO CLEAR INPUT
                </div>
              )}
              <div className="input-wrapper">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Ketik huruf atau suku kata..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchTerm('');
                  }}
                  autoFocus
                />
                <SearchIcon />
              </div>

              <div className="filters-container">
                <button
                  className={`filter-btn ${filterMode === 'awal' ? 'active' : ''}`}
                  onClick={() => setFilterMode('awal')}
                >
                  Mulai Dengan
                </button>
                <button
                  className={`filter-btn ${filterMode === 'akhir' ? 'active' : ''}`}
                  onClick={() => setFilterMode('akhir')}
                >
                  Akhiri Dengan
                </button>

                <button
                  className={`filter-btn ${filterMode === 'mode_x' ? 'active' : ''}`}
                  onClick={() => setFilterMode('mode_x')}
                  title="Cari awal [input] berakhir 'X'"
                >
                  Mode X
                </button>

                <button
                  className={`filter-btn ${filterMode === 'mode_f' ? 'active' : ''}`}
                  onClick={() => setFilterMode('mode_f')}
                  title="Cari awal [input] berakhir 'F'"
                >
                  Mode F
                </button>

                <button
                  className={`filter-btn ${filterMode === 'mode_z' ? 'active' : ''}`}
                  onClick={() => setFilterMode('mode_z')}
                  title="Cari awal [input] berakhir 'Z'"
                >
                  Mode Z
                </button>

                <button
                  className={`filter-btn ${filterMode === 'mode_y' ? 'active' : ''}`}
                  onClick={() => setFilterMode('mode_y')}
                  title="Cari awal [input] berakhir 'Y'"
                >
                  Mode Y
                </button>

                {isAdmin && (
                  <button
                    className="filter-btn add-btn"
                    onClick={() => setShowAddForm(!showAddForm)}
                    style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <PlusIcon /> {showAddForm ? 'Tutup' : 'Tambah Baru'}
                  </button>
                )}
              </div>

              {/* Add Word Form */}
              {showAddForm && (
                <div className="add-form-container">
                  <form onSubmit={handleAddWord} className="add-form">
                    <input
                      type="text"
                      value={newWord}
                      onChange={(e) => setNewWord(e.target.value)}
                      placeholder="Masukkan kata baru..."
                      className="add-input"
                    />
                    <button type="submit" className="submit-btn">Simpan</button>
                  </form>
                  {addMsg.text && (
                    <p className={`msg-text ${addMsg.type}`}>{addMsg.text}</p>
                  )}
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="loading-spinner"></div>
            ) : (
              <div className="results-section">
                {searchTerm.trim() === '' ? (
                  <div className="empty-state">
                    <EmptyIcon />
                    <h3>Mulai Pencarian</h3>
                    <p>Kamus sambung kata roblox {'>>'} Total kamus ({combinedKamus.length})</p>
                  </div>
                ) : filteredWords.length > 0 ? (
                  <>
                    <div className="stats-bar">
                      <span className="stats-text">
                        Ditemukan <span className="stats-highlight">{filteredWords.length}</span> kata
                      </span>
                    </div>
                    <div className="results-grid">
                      {filteredWords.slice(0, 150).map((word, index) => (
                        <div key={index} className="word-card group">
                          {highlightMatch(word)}
                          {isAdmin && (
                            <button
                              className="delete-word-btn"
                              onClick={() => handleDeleteWord(word)}
                              title={`Hapus kata '${word}'`}
                            >
                              <TrashIcon />
                            </button>
                          )}
                          {userAddedWords.includes(word) && (
                            <span className="user-badge" title="Kata yang Anda tambahkan" />
                          )}
                        </div>
                      ))}
                    </div>
                    {filteredWords.length > 150 && (
                      <p className="text-center" style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Menampilkan 150 dari {filteredWords.length} hasil. Ketik lebih detail untuk menyaring kata.
                      </p>
                    )}
                  </>
                ) : (
                  <div className="empty-state">
                    <h3>Tidak Ditemukan</h3>
                    <p>Tidak ada kata yang sesuai dengan pencarian Anda.</p>
                    {isAdmin && (
                      <button
                        className="filter-btn add-btn mt-4"
                        onClick={() => {
                          setNewWord(searchTerm);
                          setShowAddForm(true);
                        }}
                      >
                        Tambahkan "{searchTerm}" ke kamus?
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Theme Selector UI */}
          <div className="theme-selector-container">
            {showThemeMenu && (
              <div className="theme-options">
                <button className={`theme-btn ${theme === 'theme-awal' ? 'active' : ''}`} onClick={() => setTheme('theme-awal')}>Awal (Default)</button>
                <button className={`theme-btn ${theme === 'theme-terang' ? 'active' : ''}`} onClick={() => setTheme('theme-terang')}>Terang</button>
                <button className={`theme-btn ${theme === 'theme-modern' ? 'active' : ''}`} onClick={() => setTheme('theme-modern')}>Modern Glass</button>
                <button className={`theme-btn ${theme === 'theme-hacker' ? 'active' : ''}`} onClick={() => setTheme('theme-hacker')}>Hacker Matrix</button>
                <button className={`theme-btn ${theme === 'theme-cmd' ? 'active' : ''}`} onClick={() => setTheme('theme-cmd')}>CMD Klasik (Hitam)</button>
                <button className={`theme-btn ${theme === 'theme-cmd-white' ? 'active' : ''}`} onClick={() => setTheme('theme-cmd-white')}>CMD Klasik (Biru)</button>
                <div className="menu-divider"></div>
                {isAdmin && (
                  <>
                    <button className="theme-btn admin-btn" onClick={() => setShowAdminPanel(true)}>⚙️ Admin Settings</button>
                    <div className="menu-divider"></div>
                  </>
                )}
                <button className="theme-btn logout-btn" onClick={handleLogout}>🚪 Logout</button>
              </div>
            )}
            <button
              className="theme-toggle-btn"
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              title="Ganti Tema"
            >
              <PaletteIcon />
            </button>
          </div>

          {showAdminPanel && isAdmin && (
            <AdminPanel
              tokens={validTokens}
              setTokens={setValidTokens}
              accounts={validAccounts}
              setAccounts={setValidAccounts}
              onClose={() => setShowAdminPanel(false)}
            />
          )}

          <div className="floating-watermark">@nearusan | v1.6</div>
        </>
      )}
    </div>
  );
}

const LoginPage = ({ onLogin }) => {
  const [mode, setMode] = useState('account'); // 'account' or 'token'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">🔑</div>
          <h2>SK.ID</h2>
          <p>Masukkan kredensial untuk mengakses kamus</p>
        </div>

        <div className="login-mode-toggle">
          <button
            className={`mode-toggle-btn ${mode === 'account' ? 'active' : ''}`}
            onClick={() => setMode('account')}
          >
            Account
          </button>
          <button
            className={`mode-toggle-btn ${mode === 'token' ? 'active' : ''}`}
            onClick={() => setMode('token')}
          >
            Token
          </button>
        </div>

        <form onSubmit={(e) => onLogin(e, username, password, token)} className="login-form">
          {mode === 'account' ? (
            <>
              <div className="login-input-group">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username..."
                  required={mode === 'account'}
                />
              </div>
              <div className="login-input-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password..."
                  required={mode === 'account'}
                />
              </div>
            </>
          ) : (
            <div className="login-input-group">
              <label>Akses Token</label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Masukkan Token..."
                autoFocus
                required={mode === 'token'}
              />
            </div>
          )}

          <button type="submit" className="login-submit-btn">
            {mode === 'account' ? 'Login Access' : 'MASUKKAN TOKEN'}
          </button>
        </form>
        <div className="login-footer">
          Copyright @nearusan
        </div>
      </div>
    </div>
  );
};

const AdminPanel = ({ tokens, setTokens, accounts, setAccounts, onClose }) => {
  const [newToken, setNewToken] = useState('');
  const [newUser, setNewUser] = useState('');
  const [newPass, setNewPass] = useState('');

  const addToken = () => {
    if (!newToken.trim()) return;
    const updated = [...tokens, newToken.trim()];
    setTokens(updated);
    localStorage.setItem('validTokens', JSON.stringify(updated));
    setNewToken('');
  };

  const removeToken = (t) => {
    const updated = tokens.filter(x => x !== t);
    setTokens(updated);
    localStorage.setItem('validTokens', JSON.stringify(updated));
  };

  const addAccount = () => {
    if (!newUser.trim() || !newPass.trim()) return;
    const updated = [...accounts, { user: newUser.trim(), pass: newPass.trim() }];
    setAccounts(updated);
    localStorage.setItem('validAccounts', JSON.stringify(updated));
    setNewUser('');
    setNewPass('');
  };

  const removeAccount = (u) => {
    const updated = accounts.filter(x => x.user !== u);
    setAccounts(updated);
    localStorage.setItem('validAccounts', JSON.stringify(updated));
  };

  return (
    <div className="admin-overlay" onClick={onClose}>
      <div className="admin-panel" onClick={e => e.stopPropagation()}>
        <div className="admin-header">
          <h3>⚙️ Admin Management</h3>
          <button className="close-panel-btn" onClick={onClose}>✕</button>
        </div>

        <div className="admin-content">
          <section className="admin-section">
            <h4>Daftar Token</h4>
            <div className="admin-input-row">
              <input value={newToken} onChange={e => setNewToken(e.target.value)} placeholder="Token baru..." />
              <button onClick={addToken}>Tambah</button>
            </div>
            <div className="admin-list">
              {tokens.map(t => (
                <div key={t} className="admin-list-item">
                  <span>{t}</span>
                  <button onClick={() => removeToken(t)}>✕</button>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-section">
            <h4>Daftar Akun Pengguna</h4>
            <div className="admin-input-row column">
              <input value={newUser} onChange={e => setNewUser(e.target.value)} placeholder="Username..." />
              <input value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Password..." />
              <button onClick={addAccount}>Tambah Akun</button>
            </div>
            <div className="admin-list">
              {accounts.map(acc => (
                <div key={acc.user} className="admin-list-item">
                  <span>{acc.user}</span>
                  <button onClick={() => removeAccount(acc.user)}>✕</button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default App;
