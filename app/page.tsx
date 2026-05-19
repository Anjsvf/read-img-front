import Link from 'next/link'
import { Droplets, Flame, Shield, Zap, Camera, CheckCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 bg-grid-pattern opacity-100 pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-brand-700/10 rounded-full blur-3xl pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl"> leitura</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="btn-secondary text-sm px-4 py-2">
            Entrar
          </Link>
          <Link href="/auth/register" className="btn-primary text-sm px-4 py-2">
            Começar grátis
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-brand-400 mb-8 animate-fade-in">
          <Zap className="w-4 h-4" />
          Powered by Google Gemini AI
        </div>

        <h1 className="font-display text-6xl md:text-8xl font-extrabold leading-none mb-6 animate-fade-up">
          Leia seu medidor
          <br />
          <span className="text-gradient">em segundos</span>
        </h1>

        <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-12 animate-fade-up animate-delay-100">
          Tire uma foto do seu medidor de água ou gás e deixe a IA extrair
          a leitura automaticamente. Simples, rápido e preciso.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up animate-delay-200">
          <Link href="/auth/register" className="btn-primary text-lg px-8 py-4">
            Criar conta gratuita
          </Link>
          <Link href="/auth/login" className="btn-secondary text-lg px-8 py-4">
            Já tenho conta
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Camera,
              title: 'Foto do medidor',
              desc: 'Envie uma foto e a IA extrai o valor automaticamente com precisão.',
              delay: '',
            },
            {
              icon: Shield,
              title: 'Seguro e privado',
              desc: 'Seus dados protegidos com JWT, bcrypt e criptografia de ponta.',
              delay: 'animate-delay-100',
            },
            {
              icon: CheckCircle,
              title: 'Confirme o valor',
              desc: 'Revise e corrija a leitura antes de salvar definitivamente.',
              delay: 'animate-delay-200',
            },
          ].map(({ icon: Icon, title, desc, delay }) => (
            <div key={title} className={`card glass-hover animate-fade-up ${delay}`}>
              <div className="w-12 h-12 bg-brand-500/20 rounded-xl flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-brand-400" />
              </div>
              <h3 className="font-display font-bold text-xl mb-2">{title}</h3>
              <p className="text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Meter types */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
        <h2 className="font-display text-4xl font-bold text-center mb-12">
          Suporte para dois tipos
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card border-brand-500/30 glass-hover group">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Droplets className="w-8 h-8 text-blue-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-2xl">Água</h3>
                <p className="text-slate-400 text-sm">Hidrômetro residencial</p>
              </div>
            </div>
            <p className="text-slate-400">
              Monitore seu consumo de água mensalmente e acompanhe variações no histórico.
            </p>
          </div>

          <div className="card border-orange-500/30 glass-hover group">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-orange-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Flame className="w-8 h-8 text-orange-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-2xl">Gás</h3>
                <p className="text-slate-400 text-sm">Medidor de gás natural</p>
              </div>
            </div>
            <p className="text-slate-400">
              Acompanhe seu consumo de gás e tenha controle total sobre suas despesas.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-slate-600 text-sm">
        © {new Date().getFullYear()} MeterRead. Todos os direitos reservados.
      </footer>
    </main>
  )
}
