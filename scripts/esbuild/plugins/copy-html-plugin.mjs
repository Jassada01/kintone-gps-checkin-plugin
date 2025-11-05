import fs from "fs";
import path from "path";

export default {
  name: "copy-html-plugin",
  setup(build) {
    build.onEnd(() => {
      // Copy config.html to dist/configPage/
      const srcHtml = path.join(process.cwd(), "src/configPage/config.html");
      const distDir = path.join(process.cwd(), "dist/configPage");
      const distHtml = path.join(distDir, "config.html");

      // Create dist directory if it doesn't exist
      if (!fs.existsSync(distDir)) {
        fs.mkdirSync(distDir, { recursive: true });
      }

      // Copy HTML file
      if (fs.existsSync(srcHtml)) {
        fs.copyFileSync(srcHtml, distHtml);
        console.log("Copied config.html to dist/configPage/");
      }
    });
  }
};
