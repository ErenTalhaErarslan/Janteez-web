# JANTEEZ - 54 Jant Görseli Otomatik Arka Plan Kaldırma & Şeffaf 32-bit RGBA PNG Üretici
$ErrorActionPreference = 'Stop'

$code = @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class JanteezMatte {
    public static void ConvertToTransparentPng(string inPath, string fullOutPath, string webOutPath, int webSize) {
        using (var srcBmp = new Bitmap(inPath)) {
            int w = srcBmp.Width, h = srcBmp.Height, n = w * h;
            var rect = new Rectangle(0, 0, w, h);
            using (var workBmp = new Bitmap(w, h, PixelFormat.Format32bppArgb)) {
                using (var g = Graphics.FromImage(workBmp)) {
                    g.DrawImage(srcBmp, 0, 0, w, h);
                }

                var data = workBmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
                byte[] px = new byte[n * 4];
                Marshal.Copy(data.Scan0, px, 0, px.Length);

                byte[] mask = new byte[n]; // 0=fg, 1=bg, 2=shadow
                var q = new Queue<int>(8192);

                Func<int, int> minRgb = (idx) => {
                    int b = px[idx*4], g = px[idx*4+1], r = px[idx*4+2];
                    return Math.Min(r, Math.Min(g, b));
                };
                Func<int, int> maxRgb = (idx) => {
                    int b = px[idx*4], g = px[idx*4+1], r = px[idx*4+2];
                    return Math.Max(r, Math.Max(g, b));
                };
                Func<int, int> lum = (idx) => (px[idx*4] + px[idx*4+1]*2 + px[idx*4+2]) >> 2;

                Func<int, int, int> grad = (x, y) => {
                    int x0 = Math.Max(0, x-1), x1 = Math.Min(w-1, x+1);
                    int y0 = Math.Max(0, y-1), y1 = Math.Min(h-1, y+1);
                    int gx = Math.Abs(lum(y*w + x1) - lum(y*w + x0));
                    int gy = Math.Abs(lum(y1*w + x) - lum(y0*w + x));
                    return Math.Max(gx, gy);
                };

                Action<int> trySeed = (idx) => {
                    if (mask[idx] == 0 && minRgb(idx) >= 240 && (maxRgb(idx) - minRgb(idx)) <= 12) {
                        mask[idx] = 1;
                        q.Enqueue(idx);
                    }
                };
                for (int x = 0; x < w; x++) { trySeed(x); trySeed((h-1)*w + x); }
                for (int y = 0; y < h; y++) { trySeed(y*w); trySeed(y*w + (w-1)); }

                int[] dx4 = { 1, -1, 0, 0 };
                int[] dy4 = { 0, 0, 1, -1 };
                int shadowTopY = (int)(h * 0.82);

                while (q.Count > 0) {
                    int cur = q.Dequeue();
                    int cx = cur % w, cy = cur / w;
                    for (int d = 0; d < 4; d++) {
                        int nx = cx + dx4[d], ny = cy + dy4[d];
                        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
                        int ni = ny * w + nx;
                        if (mask[ni] != 0) continue;
                        int mn = minRgb(ni), mx = maxRgb(ni);
                        int sat = mx - mn;
                        int gr = grad(nx, ny);
                        if (mn >= 245 && sat <= 10 && gr <= 18) {
                            mask[ni] = 1;
                            q.Enqueue(ni);
                        } else if (ny >= shadowTopY && sat <= 12 && mn >= 42 && gr <= 20) {
                            mask[ni] = 2;
                            q.Enqueue(ni);
                        }
                    }
                }

                bool[] visited = new bool[n];
                var comp = new List<int>(4096);
                for (int i = 0; i < n; i++) {
                    if (mask[i] != 0 || visited[i]) continue;
                    int mn0 = minRgb(i), mx0 = maxRgb(i);
                    if (mn0 < 236 || (mx0 - mn0) > 10) continue;

                    comp.Clear();
                    q.Enqueue(i);
                    visited[i] = true;
                    int pure250 = 0, pure244 = 0;
                    long borderLumSum = 0;
                    int borderCount = 0, darkBorderCount = 0;
                    int minX = w, maxX = 0, minY = h, maxY = 0;

                    while (q.Count > 0) {
                        int cur = q.Dequeue();
                        comp.Add(cur);
                        int cmn = minRgb(cur);
                        if (cmn >= 250) pure250++;
                        if (cmn >= 244) pure244++;
                        int cx = cur % w, cy = cur / w;
                        if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
                        if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;

                        for (int d = 0; d < 4; d++) {
                            int nx = cx + dx4[d], ny = cy + dy4[d];
                            if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
                            int ni = ny * w + nx;
                            if (mask[ni] != 0) continue;
                            int mn = minRgb(ni), mx = maxRgb(ni);
                            if (mn >= 236 && (mx - mn) <= 10) {
                                if (!visited[ni]) {
                                    visited[ni] = true;
                                    q.Enqueue(ni);
                                }
                            } else {
                                int wx = Math.Min(w-1, Math.Max(0, nx + dx4[d]*2));
                                int wy = Math.Min(h-1, Math.Max(0, ny + dy4[d]*2));
                                int wl = lum(wy * w + wx);
                                borderLumSum += wl;
                                borderCount++;
                                if (wl < 190) darkBorderCount++;
                            }
                        }
                    }

                    if (comp.Count >= 30 && borderCount > 0) {
                        double r250 = (double)pure250 / comp.Count;
                        double r244 = (double)pure244 / comp.Count;
                        double avgWall = (double)borderLumSum / borderCount;
                        double darkRatio = (double)darkBorderCount / borderCount;
                        int bw = Math.Max(1, maxX - minX + 1);
                        int bh = Math.Max(1, maxY - minY + 1);
                        double aspect = (double)Math.Max(bw, bh) / Math.Min(bw, bh);
                        double fill = (double)comp.Count / (bw * bh);

                        bool largeWindow = comp.Count >= 550 && r250 >= 0.72 && (avgWall < 208.0 || darkRatio >= 0.35);
                        bool roundHole   = comp.Count >= 35 && comp.Count < 4000 && aspect <= 1.95 && fill >= 0.42 && r244 >= 0.55 && avgWall < 155.0 && darkRatio >= 0.65;
                        if (largeWindow || roundHole) {
                            foreach (int ci in comp) mask[ci] = 1;
                        }
                    }
                }

                for (int i = 0; i < n; i++) {
                    if (mask[i] == 1) {
                        px[i*4] = 0; px[i*4+1] = 0; px[i*4+2] = 0; px[i*4+3] = 0;
                    } else if (mask[i] == 2) {
                        int l = lum(i);
                        int a = Math.Max(0, Math.Min(235, (int)((252 - l) * 1.08)));
                        if (a <= 4) { px[i*4] = 0; px[i*4+1] = 0; px[i*4+2] = 0; px[i*4+3] = 0; }
                        else { px[i*4] = 12; px[i*4+1] = 16; px[i*4+2] = 22; px[i*4+3] = (byte)a; }
                    }
                }

                int[] dx8 = { 1,-1,0,0, 1,1,-1,-1 };
                int[] dy8 = { 0,0,1,-1, 1,-1,1,-1 };
                for (int pass = 0; pass < 2; pass++) {
                    var updates = new List<int[]>();
                    for (int y = 1; y < h-1; y++) {
                        for (int x = 1; x < w-1; x++) {
                            int idx = y * w + x;
                            if (mask[idx] != 0) continue;
                            bool touchesBg = false;
                            for (int d = 0; d < 8; d++) {
                                int ni = (y + dy8[d])*w + (x + dx8[d]);
                                if (pass == 0 ? (mask[ni] != 0) : (px[ni*4+3] < 95 && mask[ni] != 2)) { touchesBg = true; break; }
                            }
                            if (!touchesBg) continue;

                            int pLum = lum(idx);
                            if (pLum < 165) continue;

                            int bestIdx = idx, bestLum = pLum;
                            for (int ry = -3; ry <= 3; ry++) {
                                for (int rx = -3; rx <= 3; rx++) {
                                    int sx = x + rx, sy = y + ry;
                                    if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
                                    int si = sy * w + sx;
                                    if (mask[si] != 0 || px[si*4+3] < 245) continue;
                                    int sl = lum(si);
                                    if (sl < bestLum) { bestLum = sl; bestIdx = si; }
                                }
                            }

                            if (pLum > bestLum + 12 && bestLum < 235) {
                                double alpha = (254.0 - pLum) / Math.Max(18.0, (254.0 - bestLum));
                                alpha = Math.Max(0.0, Math.Min(1.0, alpha));
                                if (alpha < 0.96) {
                                    int nb = px[bestIdx*4], ng = px[bestIdx*4+1], nr = px[bestIdx*4+2];
                                    if (alpha > 0.15) {
                                        nb = (int)Math.Max(0, Math.Min(255, (px[idx*4]   - (1.0 - alpha)*255.0) / alpha));
                                        ng = (int)Math.Max(0, Math.Min(255, (px[idx*4+1] - (1.0 - alpha)*255.0) / alpha));
                                        nr = (int)Math.Max(0, Math.Min(255, (px[idx*4+2] - (1.0 - alpha)*255.0) / alpha));
                                    }
                                    updates.Add(new int[] { idx, nb, ng, nr, (int)(alpha * 255) });
                                }
                            }
                        }
                    }
                    foreach (var u in updates) {
                        int idx = u[0];
                        px[idx*4] = (byte)u[1]; px[idx*4+1] = (byte)u[2]; px[idx*4+2] = (byte)u[3]; px[idx*4+3] = (byte)u[4];
                    }
                }

                Marshal.Copy(px, 0, data.Scan0, px.Length);
                workBmp.UnlockBits(data);

                if (!string.IsNullOrEmpty(fullOutPath)) {
                    workBmp.Save(fullOutPath, ImageFormat.Png);
                }

                if (!string.IsNullOrEmpty(webOutPath) && webSize > 0) {
                    using (var scaled = new Bitmap(webSize, webSize, PixelFormat.Format32bppArgb))
                    using (var gs = Graphics.FromImage(scaled)) {
                        gs.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                        gs.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.HighQuality;
                        gs.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
                        gs.DrawImage(workBmp, 0, 0, webSize, webSize);
                        scaled.Save(webOutPath, ImageFormat.Png);
                    }
                }
            }
        }
    }
}
'@
Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing

$SrcRoot = "C:\Users\pc\OneDrive\Desktop\JANT GÖRSELLERİ UPDATED"
$DesktopOut = "C:\Users\pc\OneDrive\Desktop\JANT GÖRSELLERİ PNG"
$WebRoot = Join-Path (Split-Path -Parent $PSScriptRoot) "public\assets\wheels-v2"

$Map = [ordered]@{
  "ARCEO\MARSİLLİE"                 = "arceo-marsillie"
  "ARCEO\MONACO"                    = "arceo-monaco"
  "ARCEO\ROMA"                      = "arceo-roma"
  "ARCEO\VALENCİA"                  = "arceo-valencia"
  "BBS\CH-R"                        = "bbs-chr"
  "BBS\FI-R"                        = "bbs-fir"
  "BBS\LM"                          = "bbs-lm"
  "BBS\SR"                          = "bbs-sr"
  "BBS\XR"                          = "bbs-xr"
  "CMS\C-22"                        = "cms-c22"
  "CMS\C-23"                        = "cms-c23"
  "CMS\C-25"                        = "cms-c25"
  "CMS\C-27"                        = "cms-c27"
  "CMS\C-32"                        = "cms-c32"
  "ENKEİ\RPF 1"                     = "enkei-rpf1"
  "ENKEİ\TS10"                      = "enkei-ts10"
  "HRE\FF01"                        = "hre-ff01"
  "HRE\FF10"                        = "hre-ff10"
  "HRE\FF11"                        = "hre-ff11"
  "HRE\P101"                        = "hre-p101"
  "OZ RACİNG\SUPERTOURİSMO (GT)"    = "oz-superturismo-gt"
  "OZ RACİNG\SUPERTOURİSMO (LM)"    = "oz-superturismo-lm"
  "OZ RACİNG\ULTRALEGGERA"          = "oz-ultraleggera"
  "ROTİFORM"                        = "rotiform-rse"
  "VOSSEN\HF2"                      = "vossen-hf2"
  "VOSSEN\HF3"                      = "vossen-hf3"
  "VOSSEN\HF5"                      = "vossen-hf5"
}

$count = 0
$sw = [Diagnostics.Stopwatch]::StartNew()

foreach ($relDir in $Map.Keys) {
  $slug = $Map[$relDir]
  $inDir = Join-Path $SrcRoot $relDir
  $dOutDir = Join-Path $DesktopOut $relDir
  $wOutDir = Join-Path $WebRoot $slug
  New-Item -ItemType Directory -Path $dOutDir -Force | Out-Null
  New-Item -ItemType Directory -Path $wOutDir -Force | Out-Null

  $files = @(Get-ChildItem -LiteralPath $inDir -File | Sort-Object Name)
  foreach ($f in $files) {
    $num = if ($f.BaseName -match '-\s*2$') { '2' } else { '1' }
    $fullPng = Join-Path $dOutDir ($f.BaseName + '.png')
    $webPng  = Join-Path $wOutDir "$num.png"
    [JanteezMatte]::ConvertToTransparentPng($f.FullName, $fullPng, $webPng, 760)
    $count++
  }
}

$sw.Stop()
"Converted $count images to transparent 32-bit RGBA PNG in $([math]::Round($sw.Elapsed.TotalSeconds, 1))s"
"Desktop full-res folder: $DesktopOut"
"Web transparent folder: $WebRoot"
