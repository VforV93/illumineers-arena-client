import { useMutation } from '@tanstack/react-query';
import { createDeepTroubleGame, CreateDeepTroubleGamePayload } from '@/app/_hooks/data/games';

export const useCreateDeepTroubleGameMutation = () => {
    return useMutation<void, Error, CreateDeepTroubleGamePayload>({
        mutationFn: createDeepTroubleGame,
    });
};
