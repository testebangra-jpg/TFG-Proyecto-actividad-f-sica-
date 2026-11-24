import { useQuery } from '@tanstack/react-query';
import { RQ_DEMO_USERS } from '@/constants/react-query';
import { fetchDemoUsers } from '@/services/auth';

export const useDemoUsers = () => useQuery({ queryKey: [RQ_DEMO_USERS], queryFn: fetchDemoUsers });
