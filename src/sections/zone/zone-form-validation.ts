import * as Yup from 'yup';

export const ZoneSchema = Yup.object().shape({
  name: Yup.string()
    .max(255, 'Name must be at most 255 characters long')
    .required('Name is required')
    .test('no-whitespace', 'Name cannot be only whitespace', function (value) {
      if (value == null) {
        return false;
      }
      return value.trim().length > 0;
    })
    .test('word-limit', 'Name must be at most 5 words', function (value) {
      if (!value) {
        return true;
      }
      return value.trim().split(/\s+/).length <= 5;
    })
    .test('letter-limit', 'Name must be at most 30 letters', function (value) {
      if (!value) {
        return true;
      }
      const letterCount = (value.match(/[a-zA-Z]/g) || []).length;
      return letterCount <= 30;
    })
});
