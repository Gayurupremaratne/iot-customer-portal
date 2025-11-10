import * as Yup from 'yup';

export const TechnicianSchema = Yup.object().shape({
  technicianId: Yup.string().max(255).required('Technician is required!'),
  arrivalTime: Yup.date()
    .nullable()
    .min(new Date(new Date().setHours(0, 0, 0, 0)), 'Arrival time must be today or in the future')
    .test('is-not-past-time', 'Arrival time cannot be in the past', function (value) {
      if (!value) {
        return true;
      } // If the value is null or undefined, skip the validation
      const now = new Date();
      return value >= now;
    })
    .typeError('Please enter a valid date')
});
