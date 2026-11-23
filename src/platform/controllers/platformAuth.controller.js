const platformAuthService = require('../services/platformAuth.service');
const ApiResponse = require('../../shared/utils/ApiResponse');
const asyncHandler = require('../../shared/utils/asyncHandler');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await platformAuthService.loginSuperAdmin(email, password);

  // Set secure cookie as well
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('platformToken', result.token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  });

  return res.status(200).json(new ApiResponse(200, result, 'Super Admin login successful.'));
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await platformAuthService.getProfile(req.platformUser._id);
  return res.status(200).json(new ApiResponse(200, profile, 'Profile retrieved.'));
});

const createAdmin = asyncHandler(async (req, res) => {
  const newAdmin = await platformAuthService.createSuperAdmin(req.platformUser, req.body);
  return res.status(201).json(new ApiResponse(201, newAdmin, 'New Platform Admin created.'));
});

const logout = asyncHandler(async (req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  const cookieOpts = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
  res.clearCookie('platformToken', cookieOpts);
  res.clearCookie('token', cookieOpts);
  return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

module.exports = {
  login,
  getMe,
  createAdmin,
  logout,
};
