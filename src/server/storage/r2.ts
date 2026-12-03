import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

function getR2Client(): S3Client | null {
  const accountId = process.env.R2_ACCOUNT_ID
  const accessKeyId = process.env.R2_ACCESS_KEY_ID
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY
  if (!accountId || !accessKeyId || !secretAccessKey) return null

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  })
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY
  )
}

/**
 * Generates a direct-to-R2 pre-signed PUT URL so builders/homeowners can upload
 * large architectural PDFs (up to 50MB+) directly without hitting Vercel's 4.5MB limit.
 */
export async function createPresignedUploadUrl(params: {
  bucket: 'public' | 'private'
  key: string
  contentType: string
  expiresInSeconds?: number
}) {
  const client = getR2Client()
  if (!client) return null

  const bucketName =
    params.bucket === 'public'
      ? process.env.R2_PUBLIC_BUCKET || 'hoodee-public'
      : process.env.R2_PRIVATE_BUCKET || 'hoodee-private'

  const cmd = new PutObjectCommand({
    Bucket: bucketName,
    Key: params.key,
    ContentType: params.contentType,
  })

  const uploadUrl = await getSignedUrl(client, cmd, {
    expiresIn: params.expiresInSeconds ?? 600,
  })

  const publicUrl =
    params.bucket === 'public'
      ? `${(process.env.R2_PUBLIC_CDN_URL || 'https://media.hoodee.com.au').replace(/\/$/, '')}/${params.key}`
      : null

  return { uploadUrl, key: params.key, bucket: bucketName, publicUrl }
}

/**
 * Generates a short-lived (15-min default) private download URL for customer
 * house plans, Quote PDFs, shop drawings, and workshop POs ($0 egress on Cloudflare R2).
 */
export async function createPrivateSignedReadUrl(key: string, expiresInSeconds = 900) {
  const client = getR2Client()
  if (!client) return null
  const bucketName = process.env.R2_PRIVATE_BUCKET || 'hoodee-private'
  const cmd = new GetObjectCommand({ Bucket: bucketName, Key: key })
  return getSignedUrl(client, cmd, { expiresIn: expiresInSeconds })
}
