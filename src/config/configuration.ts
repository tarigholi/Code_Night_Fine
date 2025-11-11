export default () => ({
  app: {
    port: parseInt(process.env.APP_PORT ?? '3000', 10),
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT ?? '3307', 10),
    user: process.env.DB_USER || 'root',
    pass: process.env.DB_PASS || 'Yasin1400',
    name: process.env.DB_NAME || 'nest_night',
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'access-secret-dev',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-dev',
    accessExpires: process.env.JWT_ACCESS_EXPIRES ?? '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES ?? '7d',
  },
});