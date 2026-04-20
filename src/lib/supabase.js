import { createClient } from '@supabase/supabase-js';

const url = 'https://inksuwvjafsbawgjuxjj.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlua3N1d3ZqYWZzYmF3Z2p1eGpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2NDc1NTAsImV4cCI6MjA5MjIyMzU1MH0.7u4IKDblSKSVp6pbQtRda25B4oU-4U9rT75-_OLTB7o';

export const supabase = createClient(url, key);
