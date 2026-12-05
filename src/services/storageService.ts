import { supabase } from '../lib/supabaseClient'

const STORAGE_BUCKET = 'recursos_pizarra'
const MAX_IMAGE_DIMENSION = 1280
const WEBP_QUALITY = 0.8

export type ImageCategory = 'avatares' | 'fanarts' | 'screenshots'

export interface UploadedImage {
  path: string
  publicUrl: string
}

async function compressToWebp(file: File): Promise<File> {
  const image = await createImageBitmap(file)

  try {
    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(image.width, image.height),
    )
    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('No se pudo inicializar el canvas para comprimir la imagen.')
    }

    context.drawImage(image, 0, 0, width, height)

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result)
          } else {
            reject(new Error('El navegador no pudo convertir la imagen a WebP.'))
          }
        },
        'image/webp',
        WEBP_QUALITY,
      )
    })

    const originalBaseName = file.name.replace(/\.[^.]+$/, '') || 'image'
    return new File([blob], `${originalBaseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    })
  } finally {
    image.close()
  }
}

export async function uploadImage(
  pizarraId: string,
  category: ImageCategory,
  file: File,
): Promise<UploadedImage> {
  const optimizedImage = await compressToWebp(file)
  const path = `${pizarraId}/${category}/${crypto.randomUUID()}.webp`
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, optimizedImage, {
      contentType: 'image/webp',
      upsert: false,
    })

  if (error) {
    throw error
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)

  return { path, publicUrl: data.publicUrl }
}
