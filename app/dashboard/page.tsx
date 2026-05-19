'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getUser } from '@/libs/api'
import { useMeasures } from '@/hooks/useMeasures'
import { Measure } from '@/types'
import { formatDate, extractError } from '@/libs/utils'
import { Upload, Droplets, Flame, CheckCircle, Clock, ArrowRight, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const { listMeasures } = useMeasures()
  const [measures, setMeasures] = useState<Measure[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const user = getUser()

  useEffect(() => {
    listMeasures()
      .then((res) => setMeasures(res.measures))
      .catch((err) => {
        const msg = extractError(err)
        if (!msg.includes('não encontrada')) setError(msg)
      })
      .finally(() => setLoading(false))
  }, [])

  const water  = measures.filter((m) => m.measure_type === 'WATER')
  const gas    = measures.filter((m) => m.measure_type === 'GAS')
  const recent = [...measures].sort((a, b) =>
    new Date(b.measure_datetime).getTime() - new Date(a.measure_datetime).getTime()
  ).slice(0, 5)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Olá, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 mt-1">Acompanhe seu consumo de água e gás</p>
        </div>
        <Link href="/dashboard/upload" className="btn-primary flex items-center gap-2 w-fit">
          <Upload className="w-4 h-4" />
          Nova leitura
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total de leituras', value: measures.length, icon: TrendingUp, color: 'text-brand-400' },
          { label: 'Leituras de água',  value: water.length,   icon: Droplets,   color: 'text-blue-400' },
          { label: 'Leituras de gás',   value: gas.length,     icon: Flame,      color: 'text-orange-400' },
          {
            label: 'Confirmadas',
            value: measures.filter((m) => m.has_confirmed).length,
            icon: CheckCircle,
            color: 'text-green-400',
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <Icon className={`w-5 h-5 ${color} mb-3`} />
            <p className="font-display text-3xl font-bold">{loading ? '—' : value}</p>
            <p className="text-slate-400 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent readings */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold">Leituras recentes</h2>
          <Link href="/dashboard/history" className="flex items-center gap-1 text-brand-400 text-sm hover:text-brand-300 transition-colors">
            Ver todas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        )}

        {!loading && error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        {!loading && recent.length === 0 && (
          <div className="text-center py-12">
            <Upload className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">Nenhuma leitura ainda</p>
            <Link href="/dashboard/upload" className="text-brand-400 text-sm hover:text-brand-300 mt-2 inline-block">
              Fazer primeira leitura →
            </Link>
          </div>
        )}

        {!loading && recent.length > 0 && (
          <div className="space-y-3">
            {recent.map((m) => (
              <div key={m.measure_uuid} className="flex items-center gap-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  m.measure_type === 'WATER' ? 'bg-blue-500/20' : 'bg-orange-500/20'
                }`}>
                  {m.measure_type === 'WATER'
                    ? <Droplets className="w-5 h-5 text-blue-400" />
                    : <Flame className="w-5 h-5 text-orange-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">
                    {m.measure_type === 'WATER' ? 'Água' : 'Gás'}
                  </p>
                  <p className="text-slate-500 text-xs">{formatDate(m.measure_datetime)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {m.has_confirmed
                    ? <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle className="w-3.5 h-3.5" /> Confirmado</span>
                    : <span className="flex items-center gap-1 text-yellow-400 text-xs"><Clock className="w-3.5 h-3.5" /> Pendente</span>
                  }
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
