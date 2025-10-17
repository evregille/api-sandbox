/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable Tailwind CSS processing completely
  webpack: (config) => {
    // Remove any Tailwind-related processing from CSS rules
    config.module.rules.forEach((rule) => {
      if (rule.test && rule.test.toString().includes('css')) {
        rule.use = rule.use.map((use) => {
          if (use.loader && use.loader.includes('postcss-loader')) {
            return {
              ...use,
              options: {
                ...use.options,
                postcssOptions: {
                  plugins: [
                    // Only include autoprefixer, explicitly exclude Tailwind
                    ['autoprefixer', {}],
                  ],
                },
              },
            };
          }
          return use;
        });
      }
    });
    return config;
  },
};

module.exports = nextConfig;
