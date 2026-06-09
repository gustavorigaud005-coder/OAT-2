import { useEffect, useState } from 'react'

const viagensIniciais = [
  {
    id: 1,
    partida: 'São Paulo',
    destino: 'Paris',
    data: '2026-07-15',
    status: 'Planejada',
  },
  {
    id: 2,
    partida: 'Rio de Janeiro',
    destino: 'Lisboa',
    data: '2026-08-10',
    status: 'Concluída',
  },
  {
    id: 3,
    partida: 'Belo Horizonte',
    destino: 'Buenos Aires',
    data: '2026-09-05',
    status: 'Planejada',
  },
]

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
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  function carregarViagens() {
    const dados = localStorage.getItem('viagens')

    if (dados) {
      setViagens(JSON.parse(dados))
    } else {
      localStorage.setItem('viagens', JSON.stringify(viagensIniciais))
      setViagens(viagensIniciais)
    }
  }

  function salvarNoLocalStorage(lista) {
    localStorage.setItem('viagens', JSON.stringify(lista))
    setViagens(lista)
  }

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

  function salvarViagem() {
    if (!partida || !destino || !data) {
      setErro('Preencha local de partida, chegada e data.')
      return
    }

    let novaLista = [...viagens]

    if (editandoId) {
      novaLista = novaLista.map((viagem) =>
        viagem.id === editandoId
          ? { ...viagem, partida, destino, data, status }
          : viagem
      )

      setSucesso('Viagem editada com sucesso!')
    } else {
      const novaViagem = {
        id: Date.now(),
        partida,
        destino,
        data,
        status,
      }

      novaLista.push(novaViagem)
      setSucesso('Viagem salva com sucesso!')
    }

    salvarNoLocalStorage(novaLista)
    limparFormulario()
    setErro('')
  }

  function limparFormulario() {
    setPartida('')
    setDestino('')
    setData('')
    setStatus('Planejada')
    setEditandoId(null)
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

  function excluirViagem(id) {
    const novaLista = viagens.filter((viagem) => viagem.id !== id)
    salvarNoLocalStorage(novaLista)
    setSucesso('Viagem excluída com sucesso!')
  }

  const viagensFiltradas = viagens.filter((viagem) => {
    const texto = `${viagem.partida} ${viagem.destino} ${viagem.status}`.toLowerCase()
    return texto.includes(busca.toLowerCase())
  })

  const viagensConcluidas = viagens.filter((viagem) => viagem.status === 'Concluída')
  const viagensPlanejadas = viagens.filter((viagem) => viagem.status === 'Planejada')

  useEffect(() => {
    carregarViagens()
  }, [])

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
                <p>Veja todas as viagens salvas no navegador.</p>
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