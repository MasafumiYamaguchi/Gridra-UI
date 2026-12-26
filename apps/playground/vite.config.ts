import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// URLのpathnameをWindowsのドライブパスとPOSIXパスの両方で利用できる形にする。
const sourcePath = (relative: string) => decodeURIComponent(new URL(relative, import.meta.url).pathname)
  .replace(/^\/([A-Za-z]:\/)/, "$1");

export default defineConfig({
  resolve: {
    alias: {
      // 文字列の別名は前方一致するため、長い指定を先に置く。
      "@gridra-ui/core/internal": sourcePath("../../packages/core/src/internal.ts"),
      "@gridra-ui/headless/internal": sourcePath("../../packages/headless/src/internal/index.ts"),
      "@gridra-ui/core": sourcePath("../../packages/core/src/index.ts"),
      "@gridra-ui/headless": sourcePath("../../packages/headless/src/index.ts"),
      "@gridra-ui/react": sourcePath("../../packages/react/src/index.ts")
    }
  },
  plugins: [react()]
});
