import { useEffect, useState } from 'react'
import axios from 'axios'

const API = 'http://localhost:3001/viagens'

function App() {
  const [tela, setTela] = useState('login')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erroLogin, setErroLogin] = useState('')

  const [viagens, setViagens] = useState([])
  const [partida, setPartida] = useState('')
  const [destino, setDestino] = useState('')
  const [data, setData] = useState('')
  const [status, setStatus] = useState('Planejada')
  const [busca, setBusca] = useState('')
  const [editandoId, setEditandoId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  function entrar() {
    if (!email || !senha) {
      setErroLogin('Digite e-mail e senha para entrar.')
      return
    }

    if (senha.length < 4) {
      setErroLogin('A senha precisa ter pelo menos 4 caracteres.')
      return
    }

    setErroLogin('')
    setTela('dashboard')
  }

  async function buscarViagens() {
    try {
      setLoading(true)
      const resposta = await axios.get(API)
      setViagens(resposta.data)
      setErro('')
    } catch {
      setErro('Erro ao carregar viagens. Verifique se a API está ligada.')
    } finally {
      setLoading(false)
    }
  }

  async function salvarViagem() {
    if (!partida || !destino || !data) {
      setErro('Preencha local de partida, chegada e data.')
      return
    }

    try {
      const viagem = {
        partida,
        destino,
        data,
        status,
      }

      if (editandoId) {
        await axios.put(`${API}/${editandoId}`, viagem)
        setSucesso('Viagem editada com sucesso!')
      } else {
        await axios.post(API, viagem)
        setSucesso('Viagem salva com sucesso!')
      }

      limparFormulario()
      buscarViagens()
    } catch {
      setErro('Erro ao salvar viagem.')
    }
  }

  function limparFormulario() {
    setPartida('')
    setDestino('')
    setData('')
    setStatus('Planejada')
    setEditandoId(null)
    setErro('')
  }

  function prepararEdicao(viagem) {
    setPartida(viagem.partida)
    setDestino(viagem.destino)
    setData(viagem.data)
    setStatus(viagem.status || 'Planejada')
    setEditandoId(viagem.id)
    setSucesso('')
    setErro('')
    setTela('dashboard')
  }

  async function excluirViagem(id) {
    try {
      await axios.delete(`${API}/${id}`)
      setSucesso('Viagem excluída com sucesso!')
      buscarViagens()
    } catch {
      setErro('Erro ao excluir viagem.')
    }
  }

  const viagensFiltradas = viagens.filter((viagem) => {
    const texto = `${viagem.partida} ${viagem.destino} ${viagem.status}`.toLowerCase()
    return texto.includes(busca.toLowerCase())
  })

  const viagensConcluidas = viagens.filter((viagem) => viagem.status === 'Concluída')
  const viagensPlanejadas = viagens.filter((viagem) => viagem.status === 'Planejada')

  useEffect(() => {
    if (tela === 'dashboard' || tela === 'historico') {
      buscarViagens()
    }
  }, [tela])

  if (tela === 'login') {
    return (
      <div style={styles.loginPage}>
        <div style={styles.loginCard}>
          <h1 style={styles.logo}>TripPlanner ✈️</h1>
          <p style={styles.subtitle}>Organize suas viagens em um só lugar</p>

          <input
            style={styles.input}
            type="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />

          {erroLogin && <p style={styles.erro}>{erroLogin}</p>}

          <button style={styles.primaryButton} onClick={entrar}>
            Entrar
          </button>

          <p style={styles.link} onClick={() => setTela('cadastro')}>
            Criar conta
          </p>
        </div>
      </div>
    )
  }

  if (tela === 'cadastro') {
    return (
      <div style={styles.loginPage}>
        <div style={styles.loginCard}>
          <h1 style={styles.logo}>Criar Conta</h1>

          <input style={styles.input} type="text" placeholder="Nome completo" />
          <input style={styles.input} type="email" placeholder="E-mail" />
          <input style={styles.input} type="password" placeholder="Senha" />

          <button style={styles.primaryButton} onClick={() => setTela('login')}>
            Cadastrar
          </button>

          <p style={styles.link} onClick={() => setTela('login')}>
            Já tenho conta
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.dashboard}>
      <aside style={styles.sidebar}>
        <h2>TripPlanner</h2>

        <button style={styles.menuButton} onClick={() => setTela('dashboard')}>
          📊 Dashboard
        </button>

        <button style={styles.menuButton} onClick={() => setTela('historico')}>
          🕘 Histórico
        </button>

        <button style={styles.logoutButton} onClick={() => setTela('login')}>
          Sair
        </button>
      </aside>

      <main style={styles.main}>
        {tela === 'dashboard' && (
          <>
            <section style={styles.header}>
              <div>
                <h1>Dashboard de Viagens</h1>
                <p>Cadastre viagens com qualquer cidade de partida e chegada.</p>
              </div>

              <div style={styles.stats}>
                <strong>Total: {viagens.length}</strong>
                <strong>Planejadas: {viagensPlanejadas.length}</strong>
                <strong>Concluídas: {viagensConcluidas.length}</strong>
              </div>
            </section>

            <section style={styles.form}>
              <input
                style={styles.input}
                type="text"
                placeholder="Local de partida. Ex: São Paulo"
                value={partida}
                onChange={(e) => setPartida(e.target.value)}
              />

              <input
                style={styles.input}
                type="text"
                placeholder="Local de chegada. Ex: Paris"
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
              />

              <input
                style={styles.input}
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
              />

              <select
                style={styles.input}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Planejada">Planejada</option>
                <option value="Concluída">Concluída</option>
              </select>

              <button style={styles.primaryButton} onClick={salvarViagem}>
                {editandoId ? 'Salvar edição' : 'Salvar viagem'}
              </button>
            </section>

            <input
              style={styles.search}
              type="text"
              placeholder="Buscar por partida, chegada ou status..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />

            {loading && <p>Carregando viagens...</p>}
            {erro && <p style={styles.erro}>{erro}</p>}
            {sucesso && <p style={styles.sucesso}>✅ {sucesso}</p>}

            <section style={styles.cards}>
              {viagensFiltradas.map((viagem) => (
                <div style={styles.tripCard} key={viagem.id}>
                  <h3>✈️ {viagem.partida} → {viagem.destino}</h3>
                  <p>🗓 Data: {viagem.data}</p>
                  <p>📌 Status: {viagem.status}</p>

                  <div style={styles.cardActions}>
                    <button style={styles.editButton} onClick={() => prepararEdicao(viagem)}>
                      Editar
                    </button>

                    <button style={styles.deleteButton} onClick={() => excluirViagem(viagem.id)}>
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {tela === 'historico' && (
          <>
            <section style={styles.header}>
              <div>
                <h1>Histórico de Viagens</h1>
                <p>Veja todas as viagens já cadastradas no sistema.</p>
              </div>
            </section>

            <section style={styles.cards}>
              {viagens.map((viagem) => (
                <div style={styles.tripCard} key={viagem.id}>
                  <h3>🕘 {viagem.partida} → {viagem.destino}</h3>
                  <p>🗓 Data: {viagem.data}</p>
                  <p>📌 Status: {viagem.status}</p>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

const styles = {
  loginPage: {
    width: '100%',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f172a, #1e40af, #38bdf8)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginCard: {
    width: '430px',
    background: '#ffffff',
    padding: '45px',
    borderRadius: '22px',
    boxShadow: '0 25px 60px rgba(0,0,0,0.28)',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  logo: {
    color: '#1e3a8a',
    textAlign: 'center',
    fontSize: '32px',
  },
  subtitle: {
    textAlign: 'center',
    color: '#64748b',
    marginBottom: '10px',
  },
  input: {
    padding: '13px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    background: '#ffffff',
  },
  primaryButton: {
    padding: '13px',
    borderRadius: '10px',
    border: 'none',
    background: '#2563eb',
    color: '#fff',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  link: {
    textAlign: 'center',
    color: '#2563eb',
    cursor: 'pointer',
  },
  dashboard: {
    width: '100%',
    minHeight: '100vh',
    display: 'flex',
    background: '#eef2ff',
  },
  sidebar: {
    width: '260px',
    background: '#0f172a',
    color: 'white',
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  menuButton: {
    padding: '13px',
    border: 'none',
    borderRadius: '10px',
    background: '#1e3a8a',
    color: 'white',
    cursor: 'pointer',
    textAlign: 'left',
  },
  logoutButton: {
    padding: '13px',
    border: 'none',
    borderRadius: '10px',
    background: '#dc2626',
    color: 'white',
    cursor: 'pointer',
    marginTop: 'auto',
  },
  main: {
    flex: 1,
    padding: '40px',
  },
  header: {
    background: 'white',
    padding: '25px',
    borderRadius: '18px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
  },
  stats: {
    display: 'flex',
    gap: '15px',
    flexWrap: 'wrap',
    color: '#1e3a8a',
  },
  form: {
    marginTop: '25px',
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  search: {
    marginTop: '20px',
    padding: '13px',
    width: '100%',
    maxWidth: '520px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
  },
  cards: {
    display: 'flex',
    gap: '20px',
    marginTop: '30px',
    flexWrap: 'wrap',
  },
  tripCard: {
    background: 'white',
    padding: '25px',
    borderRadius: '18px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    width: '300px',
  },
  cardActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '15px',
  },
  editButton: {
    flex: 1,
    padding: '10px',
    border: 'none',
    borderRadius: '8px',
    background: '#f59e0b',
    color: 'white',
    cursor: 'pointer',
  },
  deleteButton: {
    flex: 1,
    padding: '10px',
    border: 'none',
    borderRadius: '8px',
    background: '#dc2626',
    color: 'white',
    cursor: 'pointer',
  },
  erro: {
    color: '#dc2626',
    fontWeight: 'bold',
    marginTop: '15px',
  },
  sucesso: {
    color: '#16a34a',
    marginTop: '15px',
    fontWeight: 'bold',
  },
}

export default App