import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { Customer } from 'types/customer';
import { PaginatedResponse, UseParams } from 'types/common';

export const GetCustomers = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<Customer>>> => {
  const { data } = await axiosServices(API.GET_CUSTOMERS.path, {
    method: API.GET_CUSTOMERS.method,
    params: payload
  });
  return data;
};

export const GetCustomer = async (id: string): Promise<AxiosResponse<Customer>> => {
  const { data } = await axiosServices(API.GET_CUSTOMER.path(id), {
    method: API.GET_CUSTOMER.method
  });
  return data;
};

export const CreateCustomer = async (payload: Customer): Promise<AxiosResponse<Customer>> => {
  const response = await axiosServices(API.CREATE_CUSTOMER.path, {
    method: API.CREATE_CUSTOMER.method,
    data: payload
  });

  return response;
};

export const EditCustomer = async (id: string, payload: Customer): Promise<AxiosResponse<Customer>> => {
  const response = await axiosServices(API.EDIT_CUSTOMER.path(id), {
    method: API.EDIT_CUSTOMER.method,
    data: payload
  });
  return response;
};

export const DeleteCustomer = async (id: string): Promise<AxiosResponse<Customer>> => {
  const response = await axiosServices(API.DELETE_CUSTOMER.path(id), {
    method: API.DELETE_CUSTOMER.method
  });
  return response;
};
