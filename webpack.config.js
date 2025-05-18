module.exports = {
  devServer: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    },
    static: {
      directory: './dist' // Serve static files from the build directory
    }
  },
  module: {
    rules: [
      {
        test: /\.wasm$/,
        type: 'javascript/auto',
        loader: 'file-loader',
        options: {
          name: '[name].[ext]',
          outputPath: 'assets/tfjs-backend-wasm/',
          publicPath: '/assets/tfjs-backend-wasm/'
        }
      }
    ]
  },
  resolve: {
    fallback: {
      fs: false,
      path: false
    }
  }
};
