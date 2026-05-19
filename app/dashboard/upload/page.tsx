'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import { useMeasures } from '@/hooks/useMeasures'
import { extractError } from '@/libs/utils'
import { MeasureType, UploadResponse } from '@/types'
import {
  Upload, Camera, Droplets, Flame, CheckCircle,
  Loader2, AlertCircle, RefreshCw, X
} from 'lucide-react'

type Step = 'select' | 'preview' | 'result'

export default function UploadPage() {
  const { uploadImage, confirmReading } = useMeasures()
  const fileRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>('select')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string>('')
  const [measureType, setMeasureType] = useState<MeasureType>('WATER')
  const [result, setResult] = useState<UploadResponse | null>(null)
  const [confirmedValue, setConfirmedValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith('image/')) {
      setError('Por favor, selecione uma imagem válida.')
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setStep('preview')
    setError('')
  }, [])

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  async function handleUpload() {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const datetime = new Date().toISOString()
      const res = await uploadImage(file, measureType, datetime)
      setResult(res)
      setConfirmedValue(String(res.measure_value))
      setStep('result')
    } catch (err) {
      setError(extractError(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleConfirm() {
    if (!result) return
    setConfirming(true)
    setError('')
    try {
      await confirmReading(result.measure_uuid, Number(confirmedValue))
      setConfirmed(true)
    } catch (err) {
      setError(extractError(err))
    } finally {
      setConfirming(false)
    }
  }

  function reset() {
    setStep('select')
    setFile(null)
    setPreview('')
    setResult(null)
    setConfirmedValue('')
    setConfirmed(false)
    setError('')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold">Nova leitura</h1>
        <p className="text-slate-400 mt-1">Fotografe seu medidor e a IA extrai o valor</p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-2">
        {(['select', 'preview', 'result'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              step === s ? 'bg-brand-500 text-white' :
              (['select', 'preview', 'result'].indexOf(step) > i) ? 'bg-brand-500/30 text-brand-400' :
              'bg-white/5 text-slate-600'
            }`}>
              {i + 1}
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 w-12 ${
              ['select', 'preview', 'result'].indexOf(step) > i ? 'bg-brand-500' : 'bg-white/10'
            }`} />}
          </div>
        ))}
        <span className="text-slate-500 text-sm ml-2">
          {step === 'select' ? 'Selecionar imagem' : step === 'preview' ? 'Confirmar envio' : 'Resultado'}
        </span>
      </div>

      {/* Step 1: Select */}
      {step === 'select' && (
        <div className="card space-y-6">
          {/* Measure type selector */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Tipo de medidor</label>
            <div className="grid grid-cols-2 gap-3">
              {(['WATER', 'GAS'] as MeasureType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setMeasureType(type)}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                    measureType === type
                      ? type === 'WATER'
                        ? 'border-blue-500/50 bg-blue-500/10 text-blue-400'
                        : 'border-orange-500/50 bg-orange-500/10 text-orange-400'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {type === 'WATER'
                    ? <Droplets className="w-5 h-5" />
                    : <Flame className="w-5 h-5" />
                  }
                  <span className="font-medium">{type === 'WATER' ? 'Água' : 'Gás'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-2xl p-12 text-center cursor-pointer hover:border-brand-500/50 hover:bg-brand-500/5 transition-all group"
          >
            <Camera className="w-12 h-12 text-slate-600 group-hover:text-brand-500 mx-auto mb-4 transition-colors" />
            <p className="text-slate-300 font-medium mb-1">Arraste ou clique para selecionar</p>
            <p className="text-slate-600 text-sm">JPG, PNG, WEBP até 20MB</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Preview */}
      {step === 'preview' && preview && (
        <div className="card space-y-6">
          <div className="relative rounded-xl overflow-hidden aspect-video bg-black">
            <Image src={preview} alt="Preview" fill className="object-contain" />
            <button
              onClick={reset}
              className="absolute top-3 right-3 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
            {measureType === 'WATER'
              ? <Droplets className="w-5 h-5 text-blue-400" />
              : <Flame className="w-5 h-5 text-orange-400" />
            }
            <span className="text-sm text-slate-300">
              Medidor de {measureType === 'WATER' ? 'água' : 'gás'}
            </span>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={reset} className="btn-secondary flex-1">
              Trocar imagem
            </button>
            <button onClick={handleUpload} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analisando...</>
              ) : (
                <><Upload className="w-4 h-4" /> Enviar</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Result */}
      {step === 'result' && result && (
        <div className="card space-y-6">
          {confirmed ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="font-display text-2xl font-bold mb-2">Leitura confirmada!</h2>
              <p className="text-slate-400">Valor salvo com sucesso no sistema</p>
              <button onClick={reset} className="btn-primary mt-6 flex items-center gap-2 mx-auto">
                <RefreshCw className="w-4 h-4" />
                Nova leitura
              </button>
            </div>
          ) : (
            <>
              {/* Image */}
              <div className="relative rounded-xl overflow-hidden aspect-video bg-black">
                <Image src={result.image_url} alt="Medidor" fill className="object-contain" />
              </div>

              {/* AI result */}
              <div className="bg-brand-500/10 border border-brand-500/20 rounded-xl p-4">
                <p className="text-brand-400 text-sm font-medium mb-1">Valor lido pela IA</p>
                <p className="font-display text-4xl font-bold text-white">{result.measure_value}</p>
              </div>

              {/* Confirm/correct */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Confirme ou corrija o valor
                </label>
                <input
                  type="number"
                  value={confirmedValue}
                  onChange={(e) => setConfirmedValue(e.target.value)}
                  className="input-field text-2xl font-bold"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={reset} className="btn-secondary flex-1">
                  Cancelar
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={confirming || !confirmedValue}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {confirming ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Confirmando...</>
                  ) : (
                    <><CheckCircle className="w-4 h-4" /> Confirmar</>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
