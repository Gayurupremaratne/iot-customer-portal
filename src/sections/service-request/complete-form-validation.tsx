import * as Yup from 'yup';

export const CompleteSchema = Yup.object().shape({
  finalMessage: Yup.string().required('A message contain work performed is required!'),
  actualCost: Yup.number().typeError('Value must be a number').min(0, 'Value cannot be negative')
});
