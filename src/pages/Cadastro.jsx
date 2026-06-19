import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import LogoIcon from '../components/LogoIcon'

const ERROS = {
  'User already registered': 'Este e-mail já está em uso.',
  'Password should be at least 6 characters': 'A senha deve ter pelo menos 6 caracteres.',
  'Unable to validate email address': 'Insira um e-mail válido.',
  'Too many requests': 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
}

function traduzirErro(msg) {
  for (const [chave, valor] of Object.entries(ERROS)) {
    if (msg.includes(chave)) return valor
  }
  return 'Ocorreu um erro. Tente novamente.'
}

export default function Cadastro() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [nomeCompleto, setNomeCompleto] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleCadastrar(e) {
    e.preventDefault()
    setErro('')

    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.')
      return
    }

    setCarregando(true)
    try {
      await signUp({ email, password: senha, nome_completo: nomeCompleto })
      navigate('/dashboard')
    } catch (err) {
      setErro(traduzirErro(err.message))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm sm:max-w-md">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span className="text-white text-4xl font-bold tracking-tight">EssenceCode</span>
          <LogoIcon />
        </div>

        {/* Título */}
        <h1 className="text-white text-4xl sm:text-5xl font-bold mb-10 leading-tight">
          Criar conta
        </h1>

        {/* Erro global */}
        {erro && (
          <div
            role="alert"
            className="mb-6 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-red-400 text-sm"
          >
            {erro}
          </div>
        )}

        <form onSubmit={handleCadastrar} noValidate className="flex flex-col gap-6">

          {/* Nome completo */}
          <div className="flex flex-col gap-2">
            <label htmlFor="nome" className="text-white text-lg font-medium">
              Nome completo
            </label>
            <input
              id="nome"
              type="text"
              value={nomeCompleto}
              onChange={(e) => setNomeCompleto(e.target.value)}
              placeholder="Insira seu nome"
              required
              autoComplete="name"
              className="w-full rounded-xl bg-[#313A49] border border-[#555f6f] text-white placeholder-white/70 px-4 py-4 text-base focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>

          {/* E-mail */}
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-white text-lg font-medium">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Insira seu e-mail"
              required
              autoComplete="email"
              className="w-full rounded-xl bg-[#313A49] border border-[#555f6f] text-white placeholder-white/70 px-4 py-4 text-base focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>

          {/* Senha */}
          <div className="flex flex-col gap-2">
            <label htmlFor="senha" className="text-white text-lg font-medium">
              Senha
            </label>
            <div className="relative">
              <input
                id="senha"
                type={mostrarSenha ? 'text' : 'password'}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="new-password"
                className="w-full rounded-xl bg-[#313A49] border border-[#8A94A1] text-white placeholder-[#8A94A1] px-4 py-4 pr-14 text-base focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white focus:outline-none focus:text-white focus:ring-1 focus:ring-blue-500 rounded px-2 py-1 transition"
              >
                {mostrarSenha ? <IconOlhoFechado /> : <IconOlho />}
              </button>
            </div>
            <p className="text-white/70 text-xs mt-1">Mínimo de 6 caracteres.</p>
          </div>

          {/* Confirmar senha */}
          <div className="flex flex-col gap-2">
            <label htmlFor="confirmar-senha" className="text-white text-lg font-medium">
              Confirmar senha
            </label>
            <div className="relative">
              <input
                id="confirmar-senha"
                type={mostrarConfirmar ? 'text' : 'password'}
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="new-password"
                className="w-full rounded-xl bg-[#313A49] border border-[#8A94A1] text-white placeholder-[#8A94A1] px-4 py-4 pr-14 text-base focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmar((v) => !v)}
                aria-label={mostrarConfirmar ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white focus:outline-none focus:text-white focus:ring-1 focus:ring-blue-500 rounded px-2 py-1 transition"
              >
                {mostrarConfirmar ? <IconOlhoFechado /> : <IconOlho />}
              </button>
            </div>
          </div>

          {/* Botão cadastrar */}
          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-xl bg-[#0583FC] hover:bg-[#0573e0] active:bg-[#0464c7] text-white text-xl font-semibold py-4 transition focus:outline-none focus:ring-2 focus:ring-[#0583FC] focus:ring-offset-2 focus:ring-offset-[#0F172A] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {carregando ? 'Criando conta…' : 'Criar conta'}
          </button>
        </form>

        {/* Rodapé */}
        <p className="mt-10 text-center text-white/70 text-base">
          Já possui conta?{' '}
          <Link
            to="/login"
            className="text-white font-bold hover:text-blue-300 focus:outline-none focus:underline transition"
          >
            Entrar
          </Link>
        </p>
      </div>
    </main>
  )
}

function IconOlho() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6" aria-hidden="true">
      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5C21.27 7.61 17 4.5 12 4.5zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
    </svg>
  )
}

function IconOlhoFechado() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-5 0-9.27-3.11-11-7.5a10.05 10.05 0 0 1 2.27-3.67M6.6 6.6A9.95 9.95 0 0 1 12 5c5 0 9.27 3.11 11 7.5a10.06 10.06 0 0 1-4.59 5.33M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}