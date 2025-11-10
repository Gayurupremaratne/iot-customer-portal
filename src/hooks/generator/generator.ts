import { useMutation, useQuery, UseQueryResult } from '@tanstack/react-query';
import { GetGeneratorInfo, GetGeneratorTelemetry, SendGeneratorDownlinks } from 'api/generator/generator';
import { PaginatedResponse } from 'types/common';
import { Generator, GeneratorDownlinkParams, GeneratorInfo, GeneratorParams } from 'types/generator';
import { QueryKeys } from 'types/query-keys';

export const useGetGeneratorTelemetry = (payload: GeneratorParams): UseQueryResult<PaginatedResponse<Generator>> => {
  return useQuery({
    queryKey: [QueryKeys.GENERATOR],
    queryFn: async () => {
      const response = await GetGeneratorTelemetry(payload);
      return response.data;
    }
  });
};

export const UseGetGeneratorInfo = (payload: GeneratorParams): UseQueryResult<GeneratorInfo> => {
  return useQuery({
    queryKey: [QueryKeys.GENERATOR_INFO],
    queryFn: async () => {
      const response = await GetGeneratorInfo(payload);
      return response;
    }
  });
};

export const useSendGeneratorDownlinks = (payload: GeneratorDownlinkParams) => {
  return useMutation({
    mutationKey: [QueryKeys.GENERATOR_DOWNLINK],
    mutationFn: async () => {
      const response = await SendGeneratorDownlinks(payload);
      return response;
    }
  });
};
