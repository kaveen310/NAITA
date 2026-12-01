process.env.SQLITE_PATH = process.env.SQLITE_PATH || '/tmp/naita.db';
process.env.UPLOAD_DIR = process.env.UPLOAD_DIR || '/tmp/uploads';

const { createApp } = await import('../server/dist/index.js');
const app = createApp();

export default app;
