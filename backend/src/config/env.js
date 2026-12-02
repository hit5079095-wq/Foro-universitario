import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Carga siempre backend/.env, sin importar el directorio desde el que se arranque.
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

export default process.env;
