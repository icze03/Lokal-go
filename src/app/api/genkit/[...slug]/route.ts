import {createApp} from '@genkit-ai/next';
import '@/ai/dev'; // This will register the flows we defined.

export const {GET, POST} = createApp();
