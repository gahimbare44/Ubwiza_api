module.exports = {
  apps: [
    {
      name: "mubleco_api",
      script: "mubleco.js",
      watch: true,
      env: {
        "NODE_ENV": "production"
      }
    }
  ]
};



