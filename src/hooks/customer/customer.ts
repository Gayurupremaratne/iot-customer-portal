import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { CreateCustomer, DeleteCustomer, EditCustomer, GetCustomer, GetCustomers } from 'api/customer/customer';
import { enqueueSnackbar } from 'notistack';
import { useCustomerStore } from 'store/customer';
import { ExtendedAxiosError, PaginatedResponse, ResponseType, UseParams } from 'types/common';
import { Customer } from 'types/customer';
import { QueryKeys } from 'types/query-keys';

export const useGetCustomers = (payload: UseParams, enabled?: boolean): UseQueryResult<PaginatedResponse<Customer>> => {
  return useQuery({
    queryKey: [QueryKeys.CUSTOMER],
    queryFn: async () => {
      const data = await GetCustomers(payload);
      return data;
    },
    enabled: enabled
  });
};

export const useGetCustomer = (id: string, enabled?: boolean): UseQueryResult<Customer> => {
  return useQuery({
    queryKey: [QueryKeys.CUSTOMER],
    queryFn: async () => {
      const data = await GetCustomer(id);
      return data.data;
    },
    enabled: enabled
  });
};

export const useDeleteCustomer = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return DeleteCustomer(id);
    },
    onSuccess() {
      enqueueSnackbar('Customer deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.CUSTOMER] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === 403) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to delete customer', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to delete customer', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to delete customer', { variant: 'error' });
      }
    }
  });
};

export const useCreateCustomer = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Customer) => {
      return CreateCustomer(payload);
    },
    async onSuccess() {
      enqueueSnackbar('Customer Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.CUSTOMER] });
      const customerParams: UseParams = {
        pageNumber: 1,
        perPage: 1000
      };

      const customerList = await GetCustomers(customerParams);

      if (!customerList?.data) {
        throw new Error('Error fetching customer data');
      }

      useCustomerStore.setState({
        customers: customerList?.data
      });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === 422) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to create customer', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to create customer', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to create customer', { variant: 'error' });
      }
    }
  });
};

export const useEditCustomer = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Customer }) => {
      return EditCustomer(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Customer Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.CUSTOMER] });
    },
    onError: (data: ResponseType) => {
      if (data.data) {
        const { statusCode, message } = data?.data ?? {};
        if (statusCode && message && statusCode === 500) {
          enqueueSnackbar('Failed to update customer', { variant: 'error' });
        } else {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to update customer', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to update customer', { variant: 'error' });
      }
    }
  });
};
