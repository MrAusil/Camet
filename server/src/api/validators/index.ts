export {
  uuidParamSchema,
  slugParamSchema,
  usernameParamSchema,
  paginationSchema,
  idParamSchema,
} from './common.validator.js';

export {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
} from './auth.validator.js';
export type {
  RegisterInput,
  LoginInput,
  RefreshTokenInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from './auth.validator.js';

export { updateUserSchema, listUsersSchema } from './user.validator.js';
export type { UpdateUserInput, ListUsersInput } from './user.validator.js';

export { createProfileSchema, updateProfileSchema } from './profile.validator.js';
export type { CreateProfileInput, UpdateProfileInput } from './profile.validator.js';

export {
  createCollegeSchema,
  updateCollegeSchema,
  listCollegesSchema,
} from './college.validator.js';
export type {
  CreateCollegeInput,
  UpdateCollegeInput,
  ListCollegesInput,
} from './college.validator.js';
