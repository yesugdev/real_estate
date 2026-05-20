export default () => ({
  port: parseInt(process.env.PORT ?? '4000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/real_estate',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  baseUrl: process.env.BASE_URL ?? 'http://localhost:4000',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? 'dev-access',
    accessExpires: process.env.JWT_ACCESS_EXPIRES ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES ?? '7d',
  },
});
