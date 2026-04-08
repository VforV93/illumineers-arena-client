import { useMutation } from '@tanstack/react-query';
import { createBotGame, CreateBotGamePayload } from '@/app/_hooks/data/games';

export const useCreateBotGameMutation = () => {
    return useMutation<void, Error, CreateBotGamePayload>({
        mutationFn: createBotGame,
    });
};
