import { tangani } from '../../server/api.js';
export const onRequest = ({ request, env }) => tangani(request, env);
