'use client'

import { api } from '@/libs/api'
import { ListResponse, UploadResponse, MeasureType } from '@/types'

export function useMeasures() {
  async function uploadImage(file: File, measureType: MeasureType, measureDatetime: string) {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('measure_type', measureType)
    formData.append('measure_datetime', measureDatetime)

    const { data } = await api.post<UploadResponse>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  }

  async function confirmReading(measureUuid: string, confirmedValue: number) {
    const { data } = await api.patch('/confirm', {
      measure_uuid: measureUuid,
      confirmed_value: confirmedValue,
    })
    return data
  }

  async function listMeasures(measureType?: MeasureType) {
    const params = measureType ? { measure_type: measureType } : {}
    const { data } = await api.get<ListResponse>('/measures/list', { params })
    return data
  }

  return { uploadImage, confirmReading, listMeasures }
}
