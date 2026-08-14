module.exports = {
  apps: [
    {
      name: 'pinatype-muhasebe',
      script: 'tsx',
      args: 'server/index.ts',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'development',
        PORT: 5000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
        CORS_ORIGIN: '*',
        RATE_LIMIT_MAX: 120
      }
    }
  ]
};
