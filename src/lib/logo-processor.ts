"use client";

export interface ProcessedLogo {
  dataUrl: string;
  aspectRatio: string;
}

const ALLOWED_TYPES = /^image\/(png|jpe?g|webp|svg\+xml)$/;
const MAX_BYTES = 8_000_000;

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, v));
}

export function processLogoFile(file: File): Promise<ProcessedLogo> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_TYPES.test(file.type) || file.size > MAX_BYTES) {
      reject(new Error("INVALID_FILE"));
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const iw = img.naturalWidth || 512;
        const ih = img.naturalHeight || 512;
        const k = Math.min(1, 640 / Math.max(iw, ih));
        const cw = Math.max(1, Math.round(iw * k));
        const ch = Math.max(1, Math.round(ih * k));

        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("NO_CONTEXT"));
          return;
        }

        ctx.drawImage(img, 0, 0, cw, ch);
        const imgData = ctx.getImageData(0, 0, cw, ch);
        const p = imgData.data;
        const n = cw * ch;

        let clearCount = 0;
        for (let i = 0; i < n; i++) {
          if (p[i * 4 + 3] < 200) clearCount++;
        }

        const useAlpha = clearCount / n > 0.04;
        let bg = 0;
        if (!useAlpha) {
          const corners = [0, cw - 1, (ch - 1) * cw, (ch - 1) * cw + cw - 1];
          for (const j of corners) {
            bg +=
              0.299 * p[j * 4] + 0.587 * p[j * 4 + 1] + 0.114 * p[j * 4 + 2];
          }
          bg /= 4;
        }

        let minX = cw;
        let minY = ch;
        let maxX = -1;
        let maxY = -1;

        for (let i = 0; i < n; i++) {
          const alpha = useAlpha
            ? p[i * 4 + 3]
            : clampByte(
                Math.abs(
                  0.299 * p[i * 4] +
                    0.587 * p[i * 4 + 1] +
                    0.114 * p[i * 4 + 2] -
                    bg,
                ) *
                  3.2 -
                  40,
              );

          p[i * 4] = 0;
          p[i * 4 + 1] = 0;
          p[i * 4 + 2] = 0;
          p[i * 4 + 3] = alpha;

          if (alpha > 24) {
            const xx = i % cw;
            const yy = (i / cw) | 0;
            if (xx < minX) minX = xx;
            if (xx > maxX) maxX = xx;
            if (yy < minY) minY = yy;
            if (yy > maxY) maxY = yy;
          }
        }

        if (maxX < 0) {
          reject(new Error("EMPTY_IMAGE"));
          return;
        }

        ctx.putImageData(imgData, 0, 0);

        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        const out = document.createElement("canvas");
        out.width = bw;
        out.height = bh;
        const outCtx = out.getContext("2d");
        if (!outCtx) {
          reject(new Error("NO_CONTEXT"));
          return;
        }

        outCtx.drawImage(canvas, minX, minY, bw, bh, 0, 0, bw, bh);
        resolve({
          dataUrl: out.toDataURL("image/png"),
          aspectRatio: (bw / bh).toFixed(4),
        });
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("LOAD_FAILED"));
    };

    img.src = url;
  });
}
