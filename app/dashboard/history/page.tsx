'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useMeasures } from '@/hooks/useMeasures'
import { Measure, MeasureType } from '@/types'
import { formatDate, extractError } from '@/libs/utils'
import { Droplets, Flame, CheckCircle, Clock, Filter, Search, ExternalLink } from 'lucide-react'

export default function HistoryPage() {
  const { listMeasures } = useMeasures()
  const [measures, setMeasures] = useState<Measure[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<MeasureType | 'ALL'>('ALL')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const type = filter !== 'ALL' ? filter : undefined
    setLoading(true)
    listMeasures(type)
      .then((res) => setMeasures(res.measures))
      .catch((err) => {
        const msg = extractError(err)
        if (msg.includes('não encontrada') || msg.includes('MEASURES_NOT_FOUND')) {
          setMeasures([])
        } else {
          setError(msg)
        }
      })
      .finally(() => setLoading(false))
  }, [filter])

  const sorted = [...measures]
    .sort((a, b) => new Date(b.measure_datetime).getTime() - new Date(a.measure_datetime).getTime())
    .filter((m) => search === '' || m.measure_type.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold">Histórico</h1>
        <p className="text-slate-400 mt-1">Todas as suas leituras de medidor</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          {(['ALL', 'WATER', 'GAS'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === type
                  ? 'bg-brand-500 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              {type === 'ALL' ? 'Todos' : type === 'WATER' ? 'Água' : 'Gás'}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="card text-center py-8 text-red-400">{error}</div>
      )}

      {/* Empty */}
      {!loading && !error && sorted.length === 0 && (
        <div className="card text-center py-16">
          <Droplets className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-500">Nenhuma leitura encontrada</p>
        </div>
      )}

      {/* List */}
      {!loading && !error && sorted.length > 0 && (
        <div className="grid gap-4">
          {sorted.map((m) => (
            <div key={m.measure_uuid} className="card glass-hover flex gap-4 items-start">
              {/* Thumbnail */}
              <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0">
                <Image src={m.image_url} alt="Medidor" fill className="object-cover" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {m.measure_type === 'WATER'
                    ? <Droplets className="w-4 h-4 text-blue-400" />
                    : <Flame className="w-4 h-4 text-orange-400" />
                  }
                  <span className="font-medium text-sm">
                    {m.measure_type === 'WATER' ? 'Água' : 'Gás'}
                  </span>
                  {m.has_confirmed
                    ? <span className="flex items-center gap-1 text-green-400 text-xs ml-auto">
                        <CheckCircle className="w-3.5 h-3.5" /> Confirmado
                      </span>
                    : <span className="flex items-center gap-1 text-yellow-400 text-xs ml-auto">
                        <Clock className="w-3.5 h-3.5" /> Pendente
                      </span>
                  }
                </div>

                <p className="text-slate-400 text-xs">{formatDate(m.measure_datetime)}</p>
                <p className="text-slate-600 text-xs font-mono mt-1 truncate">{m.measure_uuid}</p>
              </div>

              {/* Link */}
              <a
                href={m.image_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 hover:text-brand-400 transition-colors flex-shrink-0"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
