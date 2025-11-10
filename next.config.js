/** @type {import('next').NextConfig} */
const nextConfig = {
  modularizeImports: {
    '@mui/material': {
      transform: '@mui/material/{{member}}'
    },
    '@mui/lab': {
      transform: '@mui/lab/{{member}}'
    }
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
        pathname: '**'
      }
    ],
    domains: [process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN]
  },
  env: {
    NEXT_APP_VERSION: 'v1.0.0',
    NEXT_APP_API_URL: process.env.NEXT_PUBLIC_APP_API_URL,
    NEXT_PUBLIC_APP_LORA_URL: process.env.NEXT_PUBLIC_APP_LORA_URL,
    NEXT_PUBLIC_CLOUDFRONT_URL: process.env.NEXT_PUBLIC_CLOUDFRONT_URL,
    NEXT_PUBLIC_CLOUDFRONT_DOMAIN: process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN,
    NEXT_PUBLIC_APP_MONITORING_URL: process.env.NEXT_PUBLIC_APP_MONITORING_URL,
    NEXT_PUBLIC_APP_MONITORING_WS_URL: process.env.NEXT_PUBLIC_APP_MONITORING_WS_URL,
    FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN,
    FIREBASE_DATABASE_URL: process.env.FIREBASE_DATABASE_URL,
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID,
    FIREBASE_APP_ID: process.env.FIREBASE_APP_ID,
    FIREBASE_MEASUREMENT_ID: process.env.FIREBASE_MEASUREMENT_ID,
    MONITORING_API_KEY: process.env.MONITORING_API_KEY,
    NEXT_PUBLIC_ENVIRONMENT: process.env.NEXT_PUBLIC_ENVIRONMENT,
    SERVICE_DASHBOARD_WS_URL: process.env.SERVICE_DASHBOARD_WS_URL,
    SERVICE_DASHBOARD_API_URL: process.env.SERVICE_DASHBOARD_API_URL,
    PORTAL_WS_URL: process.env.PORTAL_WS_URL,
    PORTAL_API_KEY: process.env.PORTAL_API_KEY,
    LORAWAN_WS_URL: process.env.LORAWAN_WS_URL,
    NEXT_PUBLIC_WS_SERVER_URL: process.env.NEXT_PUBLIC_WS_SERVER_URL
  },
  async redirects() {
    return [
      {
        source: '/:id/device/device',
        destination: '/:id/device',
        permanent: false
      },
      {
        source: '/:id/device/zone',
        destination: '/:id/zone',
        permanent: false
      },
      {
        source: '/:id/device/overview',
        destination: '/:id/overview',
        permanent: false
      },
      {
        source: '/:id/device/user-activity-report',
        destination: '/:id/user-activity-report',
        permanent: false
      },
      {
        source: '/:id/device/holiday-report',
        destination: '/:id/holiday-report',
        permanent: false
      },
      {
        source: '/:id/device/service-request',
        destination: '/:id/service-request',
        permanent: false
      },
      {
        source: '/:id/device/incident',
        destination: '/:id/incident',
        permanent: false
      },
      {
        source: '/:id/device/alert-configuration',
        destination: '/:id/alert-configuration',
        permanent: false
      },
      {
        source: '/:id/device/refrigerator',
        destination: '/:id/refrigerator',
        permanent: false
      },
      {
        source: '/:id/device/sensor',
        destination: '/:id/sensor',
        permanent: false
      },
      {
        source: '/:id/device/unit-activity-report',
        destination: '/:id/unit-activity-report',
        permanent: false
      },
      {
        source: '/:id/device/gateway',
        destination: '/:id/gateway',
        permanent: false
      },
      {
        source: '/:id/device/event',
        destination: '/:id/event',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/unit-activity-report',
        destination: '/:id/unit-activity-report',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/holiday-report',
        destination: '/:id/holiday-report',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/user-activity-report',
        destination: '/:id/user-activity-report',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/device',
        destination: '/:id/device',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/zone',
        destination: '/:id/zone',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/overview',
        destination: '/:id/overview',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/incident',
        destination: '/:id/incident',
        permanent: false
      },
      {
        source: '/:id/alert-configuration/service-request',
        destination: '/:id/service-request',
        permanent: false
      },
      {
        source: '/:id/service-request/unit-activity-report',
        destination: '/:id/unit-activity-report',
        permanent: false
      },
      {
        source: '/:id/service-request/holiday-report',
        destination: '/:id/holiday-report',
        permanent: false
      },
      {
        source: '/:id/service-request/user-activity-report',
        destination: '/:id/user-activity-report',
        permanent: false
      },
      {
        source: '/:id/service-request/device',
        destination: '/:id/device',
        permanent: false
      },
      {
        source: '/:id/service-request/zone',
        destination: '/:id/zone',
        permanent: false
      },
      {
        source: '/:id/service-request/overview',
        destination: '/:id/overview',
        permanent: false
      },
      {
        source: '/:id/service-request/incident',
        destination: '/:id/incident',
        permanent: false
      },
      {
        source: '/:id/service-request/service-request',
        destination: '/:id/service-request',
        permanent: false
      },
      {
        source: '/:id/incident/unit-activity-report',
        destination: '/:id/unit-activity-report',
        permanent: false
      },
      {
        source: '/:id/incident/holiday-report',
        destination: '/:id/holiday-report',
        permanent: false
      },
      {
        source: '/:id/incident/user-activity-report',
        destination: '/:id/user-activity-report',
        permanent: false
      },
      {
        source: '/:id/incident/device',
        destination: '/:id/device',
        permanent: false
      },
      {
        source: '/:id/incident/zone',
        destination: '/:id/zone',
        permanent: false
      },
      {
        source: '/:id/incident/overview',
        destination: '/:id/overview',
        permanent: false
      },
      {
        source: '/:id/incident/incident',
        destination: '/:id/incident',
        permanent: false
      },
      {
        source: '/:id/incident/service-request',
        destination: '/:id/service-request',
        permanent: false
      },
      {
        source: '/:id/device/refrigerator',
        destination: '/:id/refrigerator',
        permanent: false
      },
      {
        source: '/:id/sensor/refrigerator',
        destination: '/:id/refrigerator',
        permanent: false
      },
      {
        source: '/:id/sensor/overview',
        destination: '/:id/overview',
        permanent: false
      },
      {
        source: '/:id/sensor/zone',
        destination: '/:id/zone',
        permanent: false
      },
      {
        source: '/:id/sensor/device',
        destination: '/:id/device',
        permanent: false
      },
      {
        source: '/:id/sensor/gateway',
        destination: '/:id/gateway',
        permanent: false
      },
      {
        source: '/:id/sensor/incident',
        destination: '/:id/incident',
        permanent: false
      },
      {
        source: '/:id/sensor/service-request',
        destination: '/:id/service-request',
        permanent: false
      },
      {
        source: '/:id/sensor/unit-activity-report',
        destination: '/:id/unit-activity-report',
        permanent: false
      },
      {
        source: '/:id/sensor/holiday-report',
        destination: '/:id/holiday-report',
        permanent: false
      },
      {
        source: '/:id/sensor/user-activity-report',
        destination: '/:id/user-activity-report',
        permanent: false
      },
      {
        source: '/:id/sensor/event',
        destination: '/:id/event',
        permanent: false
      }
    ];
  }
};

module.exports = nextConfig;
