// Some hosting panels default the app's startup file to "server.js" at the
// repo root. The real entry point lives in server/index.js - this just
// re-exports it so either path works as the configured startup file.
import './server/index.js'
