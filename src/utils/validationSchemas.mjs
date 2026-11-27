export const createUserValidationSchema = {
  user_name: {
    notEmpty: {
      errorMessage: "user name Must not be Empty",
    },
    isLength: {
      options: { min: 3, max: 12 },
      errorMessage: "user name lengh must be 3 and 12",
    },
    isString: {
      errorMessage: "User Name Must be String",
    },
  },
  password: {
    notEmpty: {
      errorMessage: "Password Must not be Empty",
    },
  },
};
