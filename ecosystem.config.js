module.exports = {
  apps: [
    {
      name: 'verification-code-tool',
      script: 'npm',
      args: 'run start',
      cwd: '/var/www/projects',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      error_file: '/var/log/verification-code-tool/error.log',
      out_file: '/var/log/verification-code-tool/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true
    }
  ]
};
