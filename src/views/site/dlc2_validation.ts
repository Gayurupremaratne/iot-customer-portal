import * as Yup from 'yup';

export const dlc2ValidationSchema = Yup.lazy((values) =>
  Yup.object().shape({
    occ_ideal: values.selectedUnits.length > 1 ? Yup.number().nullable().min(50).max(80) : Yup.number().required().min(50).max(80),
    occ_high:
      values.selectedUnits.length > 1
        ? Yup.number().nullable().min(50).max(80)
        : Yup.number()
            .required()
            .min(50)
            .max(80)
            .moreThan(Yup.ref('occ_low'), 'Occupied high temperature should be higher than occupied low temperature')
            .moreThan(Yup.ref('occ_ideal'), 'Occupied high temperature should be higher than set temperature'),
    occ_low:
      values.selectedUnits.length > 1
        ? Yup.number().nullable().min(50).max(80)
        : Yup.number()
            .required()
            .min(50)
            .max(80)
            .max(Yup.ref('occ_ideal'), 'Occupied low temperature should be less than or equal to set temperature'),
    un_occ_ideal:
      values.selectedUnits.length > 1
        ? Yup.number().nullable().min(50).max(80)
        : Yup.number()
            .required()
            .min(50)
            .max(80)
            .lessThan(Yup.ref('un_occ_high'), 'Unoccupied ideal temperature should be less than unoccupied high temperature'),
    un_occ_high: values.selectedUnits.length > 1 ? Yup.number().nullable().min(50).max(80) : Yup.number().required().min(50).max(80),
    heat_occ_ideal:
      values.selectedUnits.length > 1
        ? Yup.number().nullable().min(50).max(80)
        : Yup.number()
            .required()
            .min(50)
            .max(80)
            .moreThan(Yup.ref('heat_unocc_ideal'), 'Occupied warm temperature should be higher than unoccupied temperature')
            .test(
              'diff-less-than-20',
              'Difference between set temperature and unoccupied ideal warm temperature should not be more than 20',
              function (value) {
                const { heat_unocc_ideal } = this.parent;
                return value - heat_unocc_ideal <= 20;
              }
            ),
    heat_unocc_ideal: values.selectedUnits.length > 1 ? Yup.number().nullable().min(50).max(80) : Yup.number().required().min(50).max(80),
    heat_cool: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required(),
    fan_mode: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required(),
    fanOperation: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required(),
    recircRunLoop: Yup.string().when('fanOperation', (fanOperation, schema) => {
      if (fanOperation.toString() === 'RECIRC') {
        return schema.required('RECIRC RUN LOOP is required').matches(/^\d{2}\/\d{2}$/, 'RECIRC RUN LOOP must be in the format XX/XX');
      }
      return schema.nullable();
    }),
    occupiedHours: Yup.object().shape({
      monday: Yup.object().shape({
        start_time: Yup.string().nullable(),
        end_time: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { start_time } = this.parent;
            if (start_time && value) {
              return start_time < value;
            }
            return true;
          }),
        schedule: Yup.array().of(
          Yup.object().shape({
            description: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required('Description is required'),
            start_time: Yup.string().nullable(),
            end_time: Yup.string().nullable(),
            temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
          })
        ),
        showModal: Yup.boolean(),
        isModified: Yup.boolean()
      }),
      tuesday: Yup.object().shape({
        start_time: Yup.string().nullable(),
        end_time: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { start_time } = this.parent;
            if (start_time && value) {
              return start_time < value;
            }
            return true;
          }),
        schedule: Yup.array().of(
          Yup.object().shape({
            description: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required('Description is required'),
            start_time: Yup.string().nullable(),
            end_time: Yup.string().nullable(),
            temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
          })
        ),
        showModal: Yup.boolean(),
        isModified: Yup.boolean()
      }),
      wednesday: Yup.object().shape({
        start_time: Yup.string().nullable(),
        end_time: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { start_time } = this.parent;
            if (start_time && value) {
              return start_time < value;
            }
            return true;
          }),
        schedule: Yup.array().of(
          Yup.object().shape({
            description: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required('Description is required'),
            start_time: Yup.string().nullable(),
            end_time: Yup.string().nullable(),
            temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
          })
        ),
        showModal: Yup.boolean(),
        isModified: Yup.boolean()
      }),
      thursday: Yup.object().shape({
        start_time: Yup.string().nullable(),
        end_time: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { start_time } = this.parent;
            if (start_time && value) {
              return start_time < value;
            }
            return true;
          }),
        schedule: Yup.array().of(
          Yup.object().shape({
            description: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required('Description is required'),
            start_time: Yup.string().nullable(),
            end_time: Yup.string().nullable(),
            temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
          })
        ),
        showModal: Yup.boolean(),
        isModified: Yup.boolean()
      }),
      friday: Yup.object().shape({
        start_time: Yup.string().nullable(),
        end_time: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { start_time } = this.parent;
            if (start_time && value) {
              return start_time < value;
            }
            return true;
          }),
        schedule: Yup.array().of(
          Yup.object().shape({
            description: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required('Description is required'),
            start_time: Yup.string().nullable(),
            end_time: Yup.string().nullable(),
            temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
          })
        ),
        showModal: Yup.boolean(),
        isModified: Yup.boolean()
      }),
      saturday: Yup.object().shape({
        start_time: Yup.string().nullable(),
        end_time: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { start_time } = this.parent;
            if (start_time && value) {
              return start_time < value;
            }
            return true;
          }),
        schedule: Yup.array().of(
          Yup.object().shape({
            description: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required('Description is required'),
            start_time: Yup.string().nullable(),
            end_time: Yup.string().nullable(),
            temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
          })
        ),
        showModal: Yup.boolean(),
        isModified: Yup.boolean()
      }),
      sunday: Yup.object().shape({
        start_time: Yup.string().nullable(),
        end_time: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { start_time } = this.parent;
            if (start_time && value) {
              return start_time < value;
            }
            return true;
          }),
        schedule: Yup.array().of(
          Yup.object().shape({
            description: values.selectedUnits.length > 1 ? Yup.string().nullable() : Yup.string().required('Description is required'),
            start_time: Yup.string().nullable(),
            end_time: Yup.string().nullable(),
            temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
          })
        ),
        showModal: Yup.boolean(),
        isModified: Yup.boolean()
      })
    })
  })
);
