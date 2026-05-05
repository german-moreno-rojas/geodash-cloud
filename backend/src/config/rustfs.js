import { S3Client, CreateBucketCommand, HeadBucketCommand } from '@aws-sdk/client-s3';

const client = new S3Client({
  endpoint:        process.env.RUSTFS_ENDPOINT   || 'http://rustfs:9000',
  region:          'us-east-1',
  credentials: {
    accessKeyId:     process.env.RUSTFS_ROOT_USER     || 'admin',
    secretAccessKey: process.env.RUSTFS_ROOT_PASSWORD  || 'password123',
  },
  forcePathStyle: true,
  // forcePathStyle = true → http://rustfs:9000/bucket/key
  // Sin esto usa estilo virtual-hosted: http://bucket.rustfs:9000/key
  // que no funciona en entornos locales sin DNS wildcard
});

export const BUCKET = process.env.RUSTFS_BUCKET || 'geodash-assets';

// Crea el bucket si no existe — se llama al arrancar el backend
export async function ensureBucket() {
  try {
    await client.send(new HeadBucketCommand({ Bucket: BUCKET }));
    console.log(`[RUSTFS] Bucket '${BUCKET}' ya existe`);
  } catch (err) {
    if (err.$metadata?.httpStatusCode === 404 || err.name === 'NotFound') {
      await client.send(new CreateBucketCommand({ Bucket: BUCKET }));
      console.log(`[RUSTFS] Bucket '${BUCKET}' creado`);
    } else {
      console.error('[RUSTFS] Error verificando bucket:', err.message);
    }
  }
}

export default client;