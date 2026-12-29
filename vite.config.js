import { defineConfig } from "vite";
export default defineConfig({
  server: {
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/src/*.jpeg"],
    },
  },
  build: { chunkSizeWarningLimit: 650 },
  plugins: [
    {
      name: "offline-html",
      enforce: "post",
      generateBundle(_, bundle) {
        const html = bundle["index.html"];
        for (const [name, file] of Object.entries(bundle)) {
          if (file.type !== "chunk" || !file.isEntry) continue;
          html.source = html.source.replace(
            /<script type="module"[^>]*src="[^"]+"><\/script>/,
            () =>
              '<script type="module">' +
              file.code.replaceAll("</script", "<\\/script") +
              "</script>",
          );
          delete bundle[name];
        }
      },
    },
  ],
});
